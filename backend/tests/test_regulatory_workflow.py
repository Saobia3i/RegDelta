"""Tests for RegDelta Steps 1-7 regulatory workflow and multi-provider AI fallback."""
from __future__ import annotations

import json
from dataclasses import replace
from typing import Any

from RegDelta_ops.ai import provider as prov
from RegDelta_ops.ai.provider import AIResult, ProviderError, Request, set_provider_override
from RegDelta_ops.api.routers import regulatory
from RegDelta_ops.config import Settings
from RegDelta_ops.db import admin_session
from RegDelta_ops.models import AuditEvent
from RegDelta_ops.services.regulatory_compare import compare_frameworks, resolve_unclear_matches
from sqlalchemy import select


class _Scripted:
    def __init__(self, name: str, model: str, fn) -> None:  # type: ignore[no-untyped-def]
        self.name = name
        self.model = model
        self.fn = fn
        self.calls = 0

    def generate_structured(self, req: Request) -> AIResult:
        self.calls += 1
        return AIResult(data=self.fn(req), provider=self.name, model=self.model, input_tokens=80, output_tokens=40)


# ------------------------------------------------------------------ Pure unit tests (no DB required)


def test_fallback_chain_fails_over_openrouter_to_gemini_to_anthropic():
    def fail_429(_req: Request) -> dict[str, Any]:
        raise ProviderError("OpenRouter rate limit", status_code=429)

    def fail_503(_req: Request) -> dict[str, Any]:
        raise ProviderError("Gemini overloaded", status_code=503)

    def succeed(_req: Request) -> dict[str, Any]:
        return {"ok": True}

    p1 = _Scripted("openrouter", "anthropic/claude-3.5-sonnet", fail_429)
    p2 = _Scripted("gemini", "gemini-2.5-flash", fail_503)
    p3 = _Scripted("anthropic", "claude-3-5-sonnet-latest", succeed)
    chain = prov.FallbackChainProvider([p1, p2, p3])
    res = chain.generate_structured(Request("regulatory_document_summary", "sys", "user", {"type": "object"}))
    assert (p1.calls, p2.calls, p3.calls) == (1, 1, 1)
    assert res.provider == "anthropic"
    assert res.model == "claude-3-5-sonnet-latest"
    assert res.data == {"ok": True}


def test_resolve_cloud_fallbacks_uses_per_provider_models(monkeypatch):
    monkeypatch.setattr(prov, "list_ollama_chat_models", lambda *_a, **_kw: [])
    s = Settings(
        ai_provider="ollama",
        openrouter_api_key="or-key",
        openrouter_model="anthropic/claude-3.5-sonnet",
        gemini_api_key="gem-key",
        gemini_model="gemini-2.5-flash",
        anthropic_api_key="ant-key",
        anthropic_model="claude-3-5-sonnet-latest",
        ai_fallback_chain=["gemini", "openrouter", "anthropic"],
    )
    chain = prov.resolve_cloud_fallbacks(s, exclude={"ollama"})
    assert [(p.name, p.model) for p in chain] == [
        ("gemini", "gemini-2.5-flash"),
        ("openrouter", "anthropic/claude-3.5-sonnet"),
        ("anthropic", "claude-3-5-sonnet-latest"),
    ]
    desc = prov.describe_available_providers(s)
    assert desc["fallback_chain"] == ["gemini", "openrouter", "anthropic"]
    by_name = {item["provider"]: item for item in desc["providers"]}
    assert by_name["gemini"]["available"] is True and by_name["gemini"]["default_model"] == "gemini-2.5-flash"
    assert by_name["openrouter"]["available"] is True
    assert by_name["anthropic"]["available"] is True
    assert by_name["ollama"]["available"] is False


def test_step2_resolve_unclear_matches_labels_borderline_with_model():
    comparison = compare_frameworks(regulatory.NIST_CROSSWALK)
    initial_unclear = comparison["metrics"]["unclear_count"]
    assert initial_unclear > 0
    first_unclear = next(c for c in comparison["changes"] if c["change_type"] == "unclear")
    old_id = first_unclear["old_sections"][0]["id"]
    new_id = first_unclear["new_sections"][0]["id"]

    model = _Scripted(
        "ollama",
        "gemma4:12b",
        lambda _req: {
            "classifications": [
                {
                    "old_id": old_id,
                    "new_id": new_id,
                    "classification": "changed",
                    "rationale": "Scope expanded to include governance oversight.",
                }
            ]
        },
    )
    updated, ai_res = resolve_unclear_matches(comparison, model)
    assert ai_res is not None and ai_res.provider == "ollama"
    assert updated["metrics"]["unclear_count"] == initial_unclear - 1
    resolved = next(
        c for c in updated["changes"]
        if c["old_sections"] and c["new_sections"]
        and c["old_sections"][0]["id"] == old_id and c["new_sections"][0]["id"] == new_id
    )
    assert resolved["change_type"] == "changed"
    assert resolved["classification_source"] == "model"
    assert resolved["unclear_for_review"] is False


def test_step4_and_5_ai_summary_checker_sanitizes_and_adds_metrics():
    comparison = {
        "metrics": {"precision": 0.56, "recall": 0.1806, "unclear_count": 14},
        "counts": {"added": 22, "changed": 18, "removed": 4},
        "changes": [{"old_sections": [{"id": "PR.AC-1"}], "new_sections": [{"id": "PR.AA-01"}], "change_type": "changed"}],
    }
    data = {
        "summary": "The organization is fully compliant for PR.AA-01 and passes the audit.",
        "bangla_summary": "PR.AA-01 এর জন্য নীতি হালনাগাদ প্রয়োজন।",
        "draft_policy_update": "Update PR.AA-01 identity controls.",
        "key_actions": [{"action": "Review PR.AA-01 access controls", "owner_suggestion": "Security"}],
        "citations": [{"page": 1, "quote": "Identities and credentials are managed.", "supports": "PR.AA-01"}],
        "needs_human_review": False,
    }
    checks = regulatory._check_summary_quality(data, [{"page": 1, "text": "Identities and credentials are managed."}], comparison)
    assert checks["safe_language_passed"] is False
    assert "compliant" not in data["summary"].lower()
    assert "passes the audit" not in data["summary"].lower()
    assert checks["metrics_explained"] is True
    assert "56.0%" in data["summary"] and "18.1%" in data["summary"]
    assert checks["quote_verify_rate"] == 1.0


def test_bangla_compliance_guardrail_and_policy_section_splitting():
    data = {
        "summary": "Review PR.AA-01 access controls.",
        "bangla_summary": "এই সংস্থাটি সম্পূর্ণ কমপ্লায়েন্ট এবং সার্টিফাইড।",
        "key_actions": [{"action": "Review PR.AA-01", "owner_suggestion": "SecOps"}],
        "citations": [{"page": 1, "quote": "Access controls", "supports": "PR.AA-01"}],
    }
    checks = regulatory._check_summary_quality(data, [{"page": 1, "text": "Access controls"}], None)
    assert checks["safe_language_passed"] is False
    assert "কমপ্লায়েন্ট" not in data["bangla_summary"]
    assert "সার্টিফাইড" not in data["bangla_summary"]

    md = "# Policy\n\n## 1. Access Control\nMFA required.\n\n## 2. Incident Response\n24h triage."
    sections = regulatory._split_policy_sections(md)
    assert len(sections) == 3
    assert sections[1]["section"] == "1. Access Control" and sections[1]["page"] == 2
    assert sections[2]["section"] == "2. Incident Response" and sections[2]["page"] == 3


def test_watch_ssrf_and_folder_traversal_guards(tmp_path, monkeypatch):
    from RegDelta_ops.services.regulatory_watch import _resolve_watch_folder_target, validate_watch_url

    for bad_url in ("http://127.0.0.1:8000/secret", "http://169.254.169.254/latest/meta-data/", "ftp://example.com/a.pdf"):
        try:
            validate_watch_url(bad_url)
            raise AssertionError(f"Expected ValueError for {bad_url}")
        except ValueError:
            pass

    monkeypatch.setattr(
        "RegDelta_ops.services.regulatory_watch.get_settings",
        lambda: Settings(regulatory_watch_dir=str(tmp_path)),
    )
    try:
        _resolve_watch_folder_target("../../outside.pdf")
        raise AssertionError("Expected path traversal to be blocked")
    except ValueError:
        pass


def test_generate_with_failover_switches_on_429(monkeypatch):
    def fail_429(_req: Request) -> dict[str, Any]:
        raise ProviderError("Rate limited", status_code=429)

    p1 = _Scripted("openrouter", "or-model", fail_429)
    p2 = _Scripted("gemini", "gemini-2.5-flash", lambda _req: {"ok": True})
    monkeypatch.setattr(regulatory, "resolve_cloud_fallbacks", lambda _s, exclude=None: [p2])
    res = regulatory._generate_with_failover(
        p1,
        Request("regulatory_change_policy_impact", "sys", "user", {"type": "object"}),
        Settings(),
    )
    assert res.provider == "gemini" and res.data == {"ok": True}
    assert (p1.calls, p2.calls) == (1, 1)


# ------------------------------------------------------------------ Postgres-backed integration tests


def test_step1_watch_source_sha256_detection(api):
    tid = str(api.ids["acme"])
    first = api.ok("lead", "POST", "/v1/regulatory/watch-sources/check", json={"tenant_id": tid})
    assert first["new_version_detected"] is True
    assert first["current_sha256"] and len(first["current_sha256"]) == 64

    second = api.ok("lead", "POST", "/v1/regulatory/watch-sources/check", json={"tenant_id": tid})
    assert second["new_version_detected"] is False
    assert second["current_sha256"] == first["current_sha256"]


def test_steps_3_to_6_impact_verify_approve_and_reject(api, monkeypatch):
    tid = str(api.ids["acme"])
    policy_text = (
        "All workforce user accounts require multi-factor authentication (MFA) for remote access.\n"
        "Access permissions are reviewed annually by IT Operations."
    )

    def impact_response(req: Request) -> dict[str, Any]:
        # Parse the first two candidate transitions from user prompt
        marker = "Transitions:\n"
        start = req.user.index(marker) + len(marker)
        end = req.user.index("\n\nClient policy pages", start)
        transitions = json.loads(req.user[start:end])
        c0, c1 = transitions[0], transitions[1]
        return {
            "summary": "Assessed NIST transitions for Financial Services.",
            "bangla_summary": "আর্থিক খাতের নীতির জন্য খসড়া সুপারিশ প্রস্তুত।",
            "borderline_classifications": [],
            "changes": [
                {
                    "row_id": c0["rowId"],
                    "impact_status": "evidence_found",
                    "rationale": "Policy mandates MFA.",
                    "confidence": 0.88,
                    "regulation_quote": (c0.get("newText") or "")[:40],
                    "policy_quote": "All workforce user accounts require multi-factor authentication (MFA)",
                    "policy_quote_page": 1,
                    "recommended_policy_change": "Clarify MFA scope for hardware and service accounts.",
                    "remediation_task": "Enable phishing-resistant MFA across admin consoles.",
                },
                {
                    "row_id": c1["rowId"],
                    "impact_status": "conflict",
                    "rationale": "Fabricated quote test.",
                    "confidence": 0.90,
                    "regulation_quote": "This quote does not exist anywhere in NIST",
                    "policy_quote": "This quote does not exist in client policy",
                    "policy_quote_page": 1,
                    "recommended_policy_change": "Revise policy.",
                    "remediation_task": "Audit accounts.",
                },
            ],
        }

    scripted = _Scripted("ollama", "gemma4:12b", impact_response)
    settings = replace(regulatory.get_settings(), ai_provider="ollama", ollama_model="gemma4:12b")
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(regulatory, "get_provider", lambda **_kw: scripted)
    set_provider_override(None)

    resp = api(
        "lead",
        "POST",
        "/v1/regulatory/analyze-impact",
        data={
            "tenant_id": tid,
            "policy_text": policy_text,
            "policy_label": "SAMPLE Client Access Policy",
            "client_industry": "Financial Services / Banking",
            "policy_tone": "formal_regulatory",
            "jurisdiction": "Bangladesh Bank ICT Guidelines",
        },
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    changes = body["result"]["changes"]
    assert changes[0]["impact_status"] == "evidence_found"
    assert changes[0]["policy_quote"] != ""
    # Unverified quote item MUST be stripped and downgraded to needs_human_review
    assert changes[1]["impact_status"] == "needs_human_review"
    assert changes[1]["policy_quote"] == ""
    assert changes[1]["regulation_quote"] == ""

    fid = changes[0]["id"]
    # Step 6: reject requires comment
    bad_reject = api("expert", "POST", f"/v1/regulatory/findings/{fid}/decision", json={"decision": "reject", "comment": ""})
    assert bad_reject.status_code == 400

    # Step 6: approve persists state and writes append-only audit_events
    approved = api.ok("expert", "POST", f"/v1/regulatory/findings/{fid}/decision", json={"decision": "approve", "comment": "Verified"})
    assert approved["finding"]["review_state"] == "approved"
    with admin_session() as s:
        events = s.execute(
            select(AuditEvent).where(AuditEvent.action == "regulatory.finding.approved", AuditEvent.target_id == fid)
        ).scalars().all()
        assert len(events) == 1
