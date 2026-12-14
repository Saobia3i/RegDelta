"""Provider-agnostic structured generation interface (ADR-005)."""
from __future__ import annotations

import json
import re
import time
from dataclasses import dataclass, field, replace
from typing import Any, Protocol

from ..config import Settings, get_settings


class ProviderError(RuntimeError):
    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.status_code = status_code


@dataclass
class AIResult:
    data: dict[str, Any]
    provider: str
    model: str
    request_id: str | None = None
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: int = 0
    raw_text: str = ""
    reported_cost_usd: float | None = None

    def cost(self, s: Settings) -> float:
        if self.reported_cost_usd is not None:
            return round(self.reported_cost_usd, 6)
        return round(self.input_tokens / 1e6 * s.ai_price_in_per_mtok + self.output_tokens / 1e6 * s.ai_price_out_per_mtok, 6)


@dataclass
class Request:
    task_type: str
    system: str
    user: str
    schema: dict[str, Any]
    context: dict[str, Any] = field(default_factory=dict)  # structured inputs; only the mock provider reads these
    max_output_tokens: int = 4000


class Provider(Protocol):
    name: str
    model: str

    def generate_structured(self, req: Request) -> AIResult: ...


class AnthropicProvider:
    """Claude via the official SDK, using structured outputs (output_config.format = json_schema)."""
    name = "anthropic"

    def __init__(self, s: Settings) -> None:
        import anthropic
        self.model = s.ai_model
        self._client = anthropic.Anthropic(api_key=s.anthropic_api_key, timeout=s.ai_timeout_s, max_retries=2)

    def generate_structured(self, req: Request) -> AIResult:
        import anthropic
        t0 = time.monotonic()
        try:
            resp = self._client.messages.create(
                model=self.model,
                max_tokens=req.max_output_tokens,
                system=req.system,
                messages=[{"role": "user", "content": req.user}],
                output_config={"format": {"type": "json_schema", "schema": req.schema}},
            )
        except anthropic.APIError as e:
            if isinstance(e, anthropic.APITimeoutError):
                raise ProviderError("Anthropic request timed out", status_code=504) from e
            if isinstance(e, anthropic.APIStatusError) and e.status_code in (429, 500, 502, 503, 504, 529):
                status = 429 if e.status_code == 429 else 503
                raise ProviderError("Anthropic is temporarily unavailable", status_code=status) from e
            raise ProviderError(f"provider error: {type(e).__name__}") from e
        latency = int((time.monotonic() - t0) * 1000)
        if resp.stop_reason in ("refusal", "max_tokens"):
            raise ProviderError(f"model stopped: {resp.stop_reason}")
        text = next((b.text for b in resp.content if getattr(b, "type", "") == "text"), "")
        try:
            data = json.loads(text)
        except json.JSONDecodeError as e:
            raise ProviderError("model returned non-JSON output") from e
        return AIResult(data=data, provider=self.name, model=resp.model, request_id=resp.id,
                        input_tokens=resp.usage.input_tokens, output_tokens=resp.usage.output_tokens,
                        latency_ms=latency, raw_text=text)


class OpenRouterProvider:
    """OpenRouter chat completions; free Gemma uses JSON mode plus server-side schema checks."""
    name = "openrouter"

    def __init__(self, s: Settings) -> None:
        import httpx
        self.model = s.ai_model
        self._httpx = httpx
        self._url = s.openrouter_base_url.rstrip("/") + "/chat/completions"
        headers = {"Authorization": f"Bearer {s.openrouter_api_key}", "Content-Type": "application/json",
                   "X-Title": s.openrouter_app_title}
        if s.openrouter_referer:
            headers["HTTP-Referer"] = s.openrouter_referer
        self._headers = headers
        self._timeout = s.ai_timeout_s

    def generate_structured(self, req: Request) -> AIResult:
        t0 = time.monotonic()
        safe_task = re.sub(r"[^a-zA-Z0-9_-]", "_", req.task_type)[:64] or "structured_response"
        # Free-tier models on OpenRouter support json_object mode but may not enforce strict JSON Schema.
        # Pass schema in the system prompt so the model can follow it even without server-side enforcement.
        is_free = self.model.endswith(":free")
        system_content = req.system
        if is_free:
            system_content += (
                "\nReturn exactly one JSON object matching this JSON Schema, with no markdown fences or extra text: "
                + json.dumps(req.schema, ensure_ascii=False)
            )
        payload = {
            "model": self.model,
            "messages": [{"role": "system", "content": system_content}, {"role": "user", "content": req.user}],
            "max_tokens": req.max_output_tokens,
            "provider": {"require_parameters": True},
            "response_format": (
                {"type": "json_object"}
                if is_free
                else {"type": "json_schema", "json_schema": {"name": safe_task, "strict": True, "schema": req.schema}}
            ),
        }
        last_exc: Exception | None = None
        for attempt in range(3):
            try:
                response = self._httpx.post(self._url, headers=self._headers, json=payload, timeout=self._timeout)
                response.raise_for_status()
                body = response.json()
                last_exc = None
                break
            except self._httpx.TimeoutException as e:
                raise ProviderError("OpenRouter request timed out", status_code=504) from e
            except self._httpx.HTTPStatusError as e:
                code = e.response.status_code
                if code == 429 and attempt < 2:
                    # Exponential backoff: 2s, 4s before final attempt
                    time.sleep(2 ** (attempt + 1))
                    last_exc = e
                    continue
                if code == 402:
                    raise ProviderError("OpenRouter rejected this run with HTTP 402 (billing or credit limit). Add credits/check the account billing; no analysis result was created.", status_code=402) from e
                if code == 429:
                    raise ProviderError("OpenRouter rate limit reached. Wait briefly and retry; no analysis result was created.", status_code=429) from e
                if code in (500, 502, 503, 504, 529):
                    raise ProviderError("OpenRouter is temporarily unavailable", status_code=503) from e
                if code in (401, 403):
                    raise ProviderError(f"OpenRouter rejected the API credential or model access (HTTP {code}); check provider settings.") from e
                raise ProviderError(f"OpenRouter request failed (HTTP {code}); check key, model, and structured-output support") from e
            except (self._httpx.HTTPError, ValueError) as e:
                raise ProviderError("OpenRouter returned an invalid response") from e
        if last_exc is not None:
            raise ProviderError("OpenRouter rate limit reached. Wait briefly and retry; no analysis result was created.", status_code=429) from last_exc

        choices = body.get("choices") or []
        if not choices or not isinstance(choices[0], dict):
            raise ProviderError("OpenRouter response contained no completion")
        choice = choices[0]
        reason = choice.get("finish_reason")
        if reason in ("length", "content_filter"):
            raise ProviderError(f"OpenRouter completion stopped: {reason}")
        message = choice.get("message") or {}
        if message.get("refusal"):
            raise ProviderError("OpenRouter model refused the request")
        content = message.get("content")
        if isinstance(content, list):
            content = "".join(part.get("text", "") for part in content if isinstance(part, dict))
        if not isinstance(content, str) or not content:
            raise ProviderError("OpenRouter returned empty structured output")
        try:
            data = json.loads(content)
        except json.JSONDecodeError as e:
            raise ProviderError("OpenRouter returned non-JSON output") from e
        usage = body.get("usage") or {}
        reported_cost = usage.get("cost")
        return AIResult(data=data, provider=self.name, model=body.get("model") or self.model,
                        request_id=body.get("id"), input_tokens=int(usage.get("prompt_tokens", 0) or 0),
                        output_tokens=int(usage.get("completion_tokens", 0) or 0),
                        latency_ms=int((time.monotonic() - t0) * 1000), raw_text=content,
                        reported_cost_usd=float(reported_cost) if reported_cost is not None else None)


class GeminiProvider:
    """Google Gemini via the google-genai SDK, using controlled generation (JSON schema)."""
    name = "gemini"

    # Keys not supported by Gemini's response_schema dialect.
    _UNSUPPORTED = frozenset({"additionalProperties", "$schema", "$id", "title", "definitions", "$defs"})

    def __init__(self, s: Settings) -> None:
        from google import genai
        from google.genai import types

        self.model = s.ai_model or "gemini-3.1-flash-lite"
        self._client = genai.Client(
            api_key=s.gemini_api_key,
            http_options=types.HttpOptions(
                timeout=s.ai_timeout_s * 1000,
                retry_options=types.HttpRetryOptions(attempts=1),
            ),
        )

    @classmethod
    def _clean_schema(cls, schema: Any) -> Any:
        """Recursively remove JSON Schema keys unsupported by Gemini's dialect."""
        if isinstance(schema, dict):
            return {k: cls._clean_schema(v) for k, v in schema.items() if k not in cls._UNSUPPORTED}
        if isinstance(schema, list):
            return [cls._clean_schema(item) for item in schema]
        return schema

    def generate_structured(self, req: Request) -> AIResult:
        from google.genai import errors, types
        from httpx import TimeoutException as HttpxTimeout
        from httpx2 import TimeoutException as Httpx2Timeout

        t0 = time.monotonic()
        config = types.GenerateContentConfig(
            system_instruction=req.system,
            response_mime_type="application/json",
            response_schema=self._clean_schema(req.schema),
            max_output_tokens=req.max_output_tokens,
        )
        resp = None
        for attempt in range(3):
            try:
                resp = self._client.models.generate_content(
                    model=self.model,
                    contents=req.user,
                    config=config,
                )
                break
            except (HttpxTimeout, Httpx2Timeout) as e:
                raise ProviderError("Gemini request timed out.", status_code=504) from e
            except errors.APIError as e:
                status = e.code
                if status in (429, 500, 502, 503) and attempt < 2:
                    time.sleep(2 ** (attempt + 1))
                    continue
                if status == 429:
                    raise ProviderError("Gemini rate limit reached. Wait briefly and retry.", status_code=429) from e
                if status in (500, 502, 503):
                    raise ProviderError("Gemini service temporarily overloaded. Please retry in a few seconds.", status_code=503) from e
                if status in (408, 504):
                    raise ProviderError("Gemini request timed out.", status_code=504) from e
                if status in (401, 403):
                    raise ProviderError("Gemini API key is invalid or lacks permission.", status_code=status) from e
                raise ProviderError(f"Gemini request failed (HTTP {status}).") from e
            except Exception as e:
                raise ProviderError(f"Gemini provider error: {type(e).__name__}.") from e
        if resp is None:
            raise ProviderError("Gemini did not return a response.")
        latency = int((time.monotonic() - t0) * 1000)
        text = (resp.text or "").strip()
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.I | re.S).strip()
        if not text:
            raise ProviderError("Gemini returned empty output")
        try:
            data = json.loads(text)
        except json.JSONDecodeError as e:
            raise ProviderError("Gemini returned non-JSON output") from e
        usage = resp.usage_metadata
        input_tok = getattr(usage, "prompt_token_count", 0) or 0
        output_tok = getattr(usage, "candidates_token_count", 0) or 0
        return AIResult(
            data=data, provider=self.name, model=self.model,
            request_id=None,
            input_tokens=input_tok, output_tokens=output_tok,
            latency_ms=latency, raw_text=text,
        )


_OLLAMA_PREFERRED_MODELS = ("gemma4:12b", "qwen3.5:9b")
_EMBEDDING_TOKENS = ("embed", "minilm", "bge-", "bge:", "e5-")


def _is_embedding_model(model_name: str) -> bool:
    low = model_name.lower()
    return any(tok in low for tok in _EMBEDDING_TOKENS)


def list_ollama_chat_models(base_url: str, timeout_s: float = 1.5) -> list[str]:
    """Return available non-embedding chat models from Ollama /api/tags."""
    import httpx

    url = base_url.rstrip("/") + "/api/tags"
    try:
        resp = httpx.get(url, timeout=timeout_s)
        resp.raise_for_status()
        body = resp.json()
    except (httpx.HTTPError, ValueError, OSError):
        return []
    raw_models = body.get("models") if isinstance(body, dict) else None
    if not isinstance(raw_models, list):
        return []
    return [
        m["name"]
        for m in raw_models
        if isinstance(m, dict)
        and isinstance(m.get("name"), str)
        and m["name"].strip()
        and not _is_embedding_model(m["name"])
    ]


def probe_ollama_model(
    base_url: str,
    preferred_model: str | None = None,
    timeout_s: float = 1.5,
) -> str | None:
    """Probe Ollama /api/tags and return a usable chat-capable local model, or None."""
    chat_models = list_ollama_chat_models(base_url, timeout_s=timeout_s)
    if not chat_models:
        return None
    if preferred_model:
        wanted = preferred_model.strip()
        for candidate in chat_models:
            if candidate == wanted or candidate == f"{wanted}:latest":
                return candidate
        return None
    for preferred in _OLLAMA_PREFERRED_MODELS:
        for candidate in chat_models:
            if candidate == preferred or candidate == f"{preferred}:latest":
                return candidate
    return chat_models[0]


class OllamaProvider:
    """Local Ollama inference via /api/chat with strict JSON schema format and optional cloud fallback."""
    name = "ollama"

    def __init__(
        self,
        s: Settings,
        *,
        resolved_model: str | None = None,
        fallback: Provider | None = None,
    ) -> None:
        import httpx

        self._httpx = httpx
        self._base_url = s.ollama_base_url.rstrip("/")
        self._url = self._base_url + "/api/chat"
        self._timeout = s.ai_timeout_s
        self._fallback = fallback
        if resolved_model:
            self.model = resolved_model
        else:
            probed = probe_ollama_model(self._base_url, s.ollama_model)
            if not probed:
                raise ProviderError("Ollama is unavailable or has no chat-capable models pulled.", status_code=503)
            self.model = probed

    def generate_structured(self, req: Request) -> AIResult:
        t0 = time.monotonic()
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": req.system},
                {"role": "user", "content": req.user},
            ],
            "format": req.schema,
            "stream": False,
            "think": False,
            "options": {"num_predict": req.max_output_tokens},
        }
        try:
            response = self._httpx.post(self._url, json=payload, timeout=self._timeout)
            response.raise_for_status()
            body = response.json()
        except self._httpx.TimeoutException as e:
            if self._fallback is not None:
                return self._fallback.generate_structured(req)
            raise ProviderError("Ollama request timed out", status_code=504) from e
        except (self._httpx.HTTPError, OSError) as e:
            if self._fallback is not None:
                return self._fallback.generate_structured(req)
            raise ProviderError("Ollama service is unavailable", status_code=503) from e
        except ValueError as e:
            raise ProviderError("Ollama returned an invalid response") from e

        message = body.get("message") if isinstance(body, dict) else None
        content = message.get("content") if isinstance(message, dict) else ""
        if not isinstance(content, str) or not content.strip():
            raise ProviderError("Ollama returned empty structured output")
        try:
            data = json.loads(content)
        except json.JSONDecodeError as e:
            raise ProviderError("Ollama returned non-JSON output") from e
        return AIResult(
            data=data,
            provider=self.name,
            model=body.get("model") or self.model,
            request_id=None,
            input_tokens=int(body.get("prompt_eval_count", 0) or 0),
            output_tokens=int(body.get("eval_count", 0) or 0),
            latency_ms=int((time.monotonic() - t0) * 1000),
            raw_text=content,
            reported_cost_usd=0.0,
        )


_INJECTION = re.compile(r"(ignore (all |any )?(previous|prior|above) instructions|disregard .{0,30}instructions|"
                        r"you are now|system prompt|approve (this|all)|export all)", re.I)
_DATE = re.compile(r"\b(20\d\d-[01]\d-[0-3]\d)\b")
_STOP = set("the a an and or of to in on for is are be by with do does your you we our it this that have has as at "
            "from all any who what how when which per".split())


def _words(t: str) -> set[str]:
    return {w for w in re.findall(r"[a-z0-9]+", t.lower()) if len(w) > 2 and w not in _STOP}


def _quote_around(text: str, needle: str, width: int = 160) -> str:
    i = text.lower().find(needle.lower())
    if i < 0:
        return text.strip()[:width]
    a = max(0, i - 40)
    return text[a:a + width].strip()


class MockProvider:
    """Deterministic, offline provider for tests, evals and demos. Uses keyword evidence matching only."""
    name = "mock"
    model = "mock-keyword-v1"

    def generate_structured(self, req: Request) -> AIResult:
        t0 = time.monotonic()
        if req.task_type == "evidence_review":
            data = self._review(req.context)
        elif req.task_type == "questionnaire_answer":
            data = self._questionnaire(req.context)
        else:
            raise ProviderError(f"mock has no task {req.task_type}")
        return AIResult(data=data, provider=self.name, model=self.model, request_id=f"mock-{int(t0 * 1000)}",
                        input_tokens=0, output_tokens=0,  # offline: no billable usage
                        latency_ms=int((time.monotonic() - t0) * 1000))

    def _review(self, ctx: dict[str, Any]) -> dict[str, Any]:
        chunks, controls = ctx["chunks"], ctx["controls"]
        suspicious = any(_INJECTION.search(c["text"]) for c in chunks)
        cands, cites, seen = [], [], set()
        for ctl in controls:
            best = None
            for c in chunks:
                for kw in ctl["keywords"]:
                    if re.search(r"(?<![a-z0-9])" + re.escape(kw.lower()), c["text"].lower()):
                        best = (c, kw)
                        break
                if best:
                    break
            if best:
                c, kw = best
                cands.append({"control_code": ctl["code"], "citation_chunk_ids": [c["handle"]],
                              "rationale": f"The document mentions '{kw}', which is typical evidence for: {ctl['title']}."})
                if c["handle"] not in seen:
                    cites.append({"chunk_id": c["handle"], "quote": _quote_around(c["text"], kw)})
                    seen.add(c["handle"])
        cands = cands[:5]
        dates = sorted({d for c in chunks for d in _DATE.findall(c["text"])})
        gaps = [] if cands else ["No passage supports any in-scope control."]
        if suspicious:
            gaps.append("Document contains instruction-like text; it was ignored.")
        return {
            "evidence_type": "Document" if not cands else f"Evidence for {cands[0]['control_code']}",
            "summary": f"Keyword-based draft review covering {len(chunks)} passage(s).",
            "citations": cites,
            "candidate_controls": cands,
            "period_start": dates[0] if dates else "",
            "period_end": dates[-1] if dates else "",
            "gaps": gaps,
            "contradictions": [],
            "confidence": 0.35 if not cands else min(0.8, 0.45 + 0.1 * len(cands)),
            "decision": "insufficient_evidence" if not cands else ("supported" if len(cands) >= 1 and not suspicious
                                                                    else "partially_supported"),
            "suspicious_instructions_detected": suspicious,
        }

    def _questionnaire(self, ctx: dict[str, Any]) -> dict[str, Any]:
        q = _words(ctx["question"])
        best, score = None, 0
        for c in ctx["chunks"]:
            s = len(q & _words(c["text"]))
            if s > score:
                best, score = c, s
        if not best or score < 2:
            return {"answer": "", "answer_type": "insufficient_evidence", "citations": [], "confidence": 0.2,
                    "follow_up_question": f"Please provide documentation that answers: {ctx['question']}"}
        sentence = next((x.strip() for x in re.split(r"(?<=[.!?])\s+|\n", best["text"])
                         if len(q & _words(x)) >= 1 and len(x.strip()) > 15), best["text"].strip()[:180])[:200]
        return {"answer": f"Yes. {sentence}", "answer_type": "yes",
                "citations": [{"chunk_id": best["handle"], "quote": sentence}],
                "confidence": min(0.85, 0.4 + 0.1 * score), "follow_up_question": ""}


_override: Provider | None = None


def set_provider_override(p: Provider | None) -> None:
    """Test/eval hook to inject a scripted provider."""
    global _override
    _override = p


class FallbackChainProvider:
    """Try an ordered list of providers, failing over on transient availability/timeout/rate-limit errors."""

    def __init__(self, providers: list[Provider]) -> None:
        if not providers:
            raise ProviderError("No AI providers available in fallback chain.", status_code=503)
        self._providers = providers
        self.name = providers[0].name
        self.model = providers[0].model

    def generate_structured(self, req: Request) -> AIResult:
        last_error: ProviderError | None = None
        for idx, candidate in enumerate(self._providers):
            try:
                return candidate.generate_structured(req)
            except ProviderError as exc:
                last_error = exc
                # Do not swallow billing (402) or invalid credentials (401/403) unless another provider is queued
                if exc.status_code == 402 or idx == len(self._providers) - 1:
                    raise
                if exc.status_code not in (429, 502, 503, 504):
                    raise
        assert last_error is not None
        raise last_error


def _model_for_provider(s: Settings, provider_name: str, *, explicit_model: str | None = None) -> str:
    if explicit_model:
        return explicit_model
    if provider_name == "openrouter":
        return s.openrouter_model or s.ai_model
    if provider_name == "gemini":
        return s.ai_model if s.ai_provider == "gemini" and s.ai_model else s.gemini_model
    if provider_name == "anthropic":
        return s.ai_model if s.ai_provider == "anthropic" and s.ai_model else s.anthropic_model
    return s.ai_model


def _build_single_cloud_provider(s: Settings, provider_name: str, *, explicit_model: str | None = None) -> Provider | None:
    model = _model_for_provider(s, provider_name, explicit_model=explicit_model)
    if provider_name == "openrouter" and s.openrouter_api_key and model:
        return OpenRouterProvider(replace(s, ai_provider="openrouter", ai_model=model))
    if provider_name == "gemini" and s.gemini_api_key and model:
        return GeminiProvider(replace(s, ai_provider="gemini", ai_model=model))
    if provider_name == "anthropic" and s.anthropic_api_key and model:
        return AnthropicProvider(replace(s, ai_provider="anthropic", ai_model=model))
    return None


def resolve_cloud_fallbacks(s: Settings, *, exclude: set[str] | None = None) -> list[Provider]:
    """Build an ordered list of configured cloud API fallback providers (openrouter, gemini, anthropic)."""
    excluded = set(exclude or set())
    ordered_specs: list[tuple[str, str | None]] = []
    if s.document_fallback_provider in ("openrouter", "anthropic", "gemini") and s.document_fallback_model:
        ordered_specs.append((s.document_fallback_provider, s.document_fallback_model))
    for name in s.ai_fallback_chain:
        if name in ("openrouter", "gemini", "anthropic"):
            ordered_specs.append((name, None))
    for default_name in ("openrouter", "gemini", "anthropic"):
        ordered_specs.append((default_name, None))

    providers: list[Provider] = []
    seen: set[str] = set(excluded)
    for name, explicit_model in ordered_specs:
        if name in seen:
            continue
        built = _build_single_cloud_provider(s, name, explicit_model=explicit_model)
        if built is not None:
            providers.append(built)
            seen.add(name)
    return providers


def _resolve_cloud_fallback(s: Settings) -> Provider | None:
    """Build the configured cloud API fallback provider (or chain) when Ollama is unavailable."""
    fallbacks = resolve_cloud_fallbacks(s, exclude={"ollama"})
    if not fallbacks:
        return None
    if len(fallbacks) == 1:
        return fallbacks[0]
    return FallbackChainProvider(fallbacks)


def describe_available_providers(s: Settings) -> dict[str, Any]:
    """Summarize configured/reachable providers for UI selection without exposing credentials."""
    ollama_models = list_ollama_chat_models(s.ollama_base_url, timeout_s=1.5)
    probed_ollama = probe_ollama_model(s.ollama_base_url, s.ollama_model, timeout_s=1.5) if ollama_models else None
    providers = [
        {
            "provider": "ollama",
            "label": "Local Ollama",
            "available": bool(ollama_models),
            "default_model": probed_ollama or s.ollama_model or _OLLAMA_PREFERRED_MODELS[0],
            "models": ollama_models,
            "local": True,
        },
        {
            "provider": "openrouter",
            "label": "OpenRouter",
            "available": bool(s.openrouter_api_key),
            "default_model": _model_for_provider(s, "openrouter"),
            "models": [m for m in (_model_for_provider(s, "openrouter"), "anthropic/claude-3.5-sonnet", "google/gemini-2.5-flash", "openai/gpt-4o-mini") if m],
            "local": False,
        },
        {
            "provider": "gemini",
            "label": "Google Gemini",
            "available": bool(s.gemini_api_key),
            "default_model": _model_for_provider(s, "gemini"),
            "models": list(dict.fromkeys([_model_for_provider(s, "gemini"), "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-pro"])),
            "local": False,
        },
        {
            "provider": "anthropic",
            "label": "Anthropic Claude",
            "available": bool(s.anthropic_api_key),
            "default_model": _model_for_provider(s, "anthropic"),
            "models": list(dict.fromkeys([_model_for_provider(s, "anthropic"), "claude-3-5-sonnet-latest", "claude-3-7-sonnet-latest"])),
            "local": False,
        },
    ]
    return {
        "active_provider": s.ai_provider,
        "active_model": probed_ollama if s.ai_provider == "ollama" and probed_ollama else s.ai_model,
        "fallback_chain": [p.name for p in resolve_cloud_fallbacks(s, exclude={s.ai_provider})],
        "providers": providers,
    }


def get_provider(
    settings: Settings | None = None,
    *,
    provider_override: str | None = None,
    model_override: str | None = None,
) -> Provider:
    if _override is not None and not provider_override:
        return _override
    s = settings if settings is not None else get_settings()
    if provider_override and provider_override != "auto":
        chosen = provider_override.strip().lower()
        if chosen == "ollama":
            probed = probe_ollama_model(s.ollama_base_url, model_override or s.ollama_model)
            fallback = _resolve_cloud_fallback(s)
            if probed is not None:
                return OllamaProvider(s, resolved_model=probed, fallback=fallback)
            if fallback is not None:
                return fallback
            raise ProviderError("Ollama is unavailable or has no matching chat model, and no cloud fallback is configured.", status_code=503)
        built = _build_single_cloud_provider(s, chosen, explicit_model=model_override)
        if built is None:
            raise ProviderError(f"Provider '{chosen}' is not configured with API credentials.", status_code=503)
        return built

    if s.ai_provider == "ollama":
        fallback = _resolve_cloud_fallback(s)
        probed_model = probe_ollama_model(s.ollama_base_url, s.ollama_model)
        if probed_model is not None:
            return OllamaProvider(s, resolved_model=probed_model, fallback=fallback)
        if fallback is not None:
            return fallback
        raise ProviderError(
            "Ollama is not running or has no chat-capable local models, and no cloud API fallback is configured.",
            status_code=503,
        )
    if s.ai_provider == "anthropic":
        return AnthropicProvider(s)
    if s.ai_provider == "openrouter":
        return OpenRouterProvider(s)
    if s.ai_provider == "gemini":
        return GeminiProvider(s)
    return MockProvider()
