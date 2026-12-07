"""Step 1: Autonomous & on-demand regulatory source version detection (SHA-256 diffing)."""
from __future__ import annotations

import hashlib
import ipaddress
import json
import socket
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import audit
from ..config import get_settings
from ..models import RegulatoryWatchSource
from .regulatory_compare import compare_frameworks

_BUNDLED_CROSSWALK_PATH = Path(__file__).resolve().parents[1] / "content" / "regulatory" / "nist_csf_11_20_crosswalk.json"


def validate_watch_url(url: str) -> str:
    """Reject non-HTTP(S) schemes and hosts resolving to private, loopback, or link-local IPs (SSRF defense)."""
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Watched URL must be a valid http:// or https:// address.")
    host = parsed.hostname.strip().lower()
    if host in ("localhost", "127.0.0.1", "::1") or host.endswith(".local") or host.endswith(".internal"):
        raise ValueError("Watched URL cannot target local or internal hosts.")
    try:
        ip = ipaddress.ip_address(host)
        addrs = [ip]
    except ValueError:
        try:
            infos = socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == "https" else 80), type=socket.SOCK_STREAM)
            addrs = [ipaddress.ip_address(info[4][0]) for info in infos]
        except OSError as exc:
            raise ValueError(f"Could not resolve watched host: {host}") from exc
    for addr in addrs:
        if addr.is_private or addr.is_loopback or addr.is_link_local or addr.is_multicast or addr.is_reserved or addr.is_unspecified:
            raise ValueError("Watched URL resolved to a blocked non-public IP range.")
    return url.strip()


def _resolve_watch_folder_target(source_uri: str) -> Path:
    """Resolve a folder watch path strictly inside RegDelta_REGULATORY_WATCH_DIR (or workspace cwd)."""
    settings = get_settings()
    base_dir = Path(settings.regulatory_watch_dir).resolve() if settings.regulatory_watch_dir else Path.cwd().resolve()
    raw_uri = source_uri.strip()
    if not raw_uri:
        target = base_dir
    else:
        candidate = Path(raw_uri)
        target = candidate.resolve() if candidate.is_absolute() else (base_dir / candidate).resolve()
    try:
        target.relative_to(base_dir)
    except ValueError as exc:
        raise ValueError("Watched folder path must stay inside the configured watch directory.") from exc
    if not target.exists():
        raise FileNotFoundError(f"Watched path does not exist: {source_uri}")
    if target.is_dir():
        files = sorted(
            (p for p in target.iterdir() if p.is_file() and p.suffix.lower() in (".pdf", ".txt", ".md", ".json")),
            key=lambda p: p.stat().st_mtime,
            reverse=True,
        )
        if not files:
            raise FileNotFoundError(f"No supported regulatory files (.pdf/.txt/.md/.json) in {source_uri}")
        target = files[0]
    return target


def _read_source_bytes(source: RegulatoryWatchSource) -> tuple[bytes, str]:
    """Read the current bytes of a watched source and return (raw_bytes, version_label)."""
    if source.source_type == "bundled":
        raw = _BUNDLED_CROSSWALK_PATH.read_bytes()
        return raw, "NIST CSF 2.0 (bundled public source)"

    if source.source_type == "folder":
        target = _resolve_watch_folder_target(source.source_uri)
        raw = target.read_bytes()
        return raw, target.name

    if source.source_type == "url":
        safe_url = validate_watch_url(source.source_uri)
        resp = httpx.get(safe_url, timeout=20.0, follow_redirects=False)
        resp.raise_for_status()
        etag = resp.headers.get("etag") or resp.headers.get("last-modified") or safe_url.rsplit("/", 1)[-1]
        return resp.content, str(etag)[:120]

    raise ValueError(f"Unsupported watch source_type: {source.source_type}")


def check_watch_source(
    s: Session,
    source: RegulatoryWatchSource,
    *,
    actor_id: uuid.UUID | None = None,
    actor_type: str = "worker",
) -> dict[str, Any]:
    """Check one watched source, compare SHA-256 against last_sha256, and run deterministic compare on change."""
    now = datetime.now(timezone.utc)
    previous_sha = source.last_sha256
    try:
        raw, version_label = _read_source_bytes(source)
    except Exception as exc:  # noqa: BLE001
        source.last_checked_at = now
        source.status = "error"
        source.last_result = {"status": "error", "error": str(exc)[:400], "checked_at": now.isoformat()}
        audit.record(
            s,
            "regulatory.watch.error",
            tenant_id=source.tenant_id,
            actor_id=actor_id,
            actor_type=actor_type,
            target_type="regulatory_watch_source",
            target_id=source.id,
            outcome="failure",
            error=str(exc)[:300],
        )
        s.flush()
        return source.last_result

    current_sha = hashlib.sha256(raw).hexdigest()
    new_version_detected = previous_sha != current_sha
    source.last_checked_at = now
    source.status = "active"

    comparison_summary: dict[str, Any] | None = None
    if new_version_detected:
        source.last_sha256 = current_sha
        source.last_version_label = version_label
        source.last_change_detected_at = now
        if source.source_type == "bundled":
            ds = json.loads(raw.decode("utf-8"))
            comp = compare_frameworks(ds)
            comparison_summary = {"metrics": comp["metrics"], "counts": comp["counts"]}

    result = {
        "source_id": str(source.id),
        "name": source.name,
        "framework_code": source.framework_code,
        "source_type": source.source_type,
        "source_uri": source.source_uri,
        "previous_sha256": previous_sha,
        "current_sha256": current_sha,
        "version_label": version_label,
        "new_version_detected": new_version_detected,
        "checked_at": now.isoformat(),
        "bytes_checked": len(raw),
        "comparison_summary": comparison_summary,
    }
    source.last_result = result
    audit.record(
        s,
        "regulatory.watch.new_version_detected" if new_version_detected else "regulatory.watch.no_change",
        tenant_id=source.tenant_id,
        actor_id=actor_id,
        actor_type=actor_type,
        target_type="regulatory_watch_source",
        target_id=source.id,
        previous_sha256=previous_sha,
        current_sha256=current_sha,
        new_version_detected=new_version_detected,
    )
    s.flush()
    return result


def ensure_default_watch_source(s: Session, tenant_id: uuid.UUID) -> RegulatoryWatchSource:
    """Return the tenant's existing watch source or register the default bundled NIST CSF watch source."""
    existing = s.execute(
        select(RegulatoryWatchSource)
        .where(RegulatoryWatchSource.tenant_id == tenant_id)
        .order_by(RegulatoryWatchSource.created_at.asc())
    ).scalars().first()
    if existing is not None:
        return existing
    src = RegulatoryWatchSource(
        tenant_id=tenant_id,
        name="NIST CSF Public Source Monitor",
        framework_code="NIST-CSF",
        source_type="bundled",
        source_uri="nist_csf_11_20_crosswalk.json",
        status="active",
    )
    s.add(src)
    s.flush()
    return src
