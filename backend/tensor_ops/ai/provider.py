"""Provider-agnostic structured generation interface (ADR-005)."""
from __future__ import annotations

import json
import math
import re
import time
from dataclasses import dataclass, field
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
            except (self._httpx.NetworkError, self._httpx.RemoteProtocolError) as e:
                raise ProviderError("OpenRouter connection failed", status_code=503) from e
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

        if not isinstance(body, dict):
            raise ProviderError("OpenRouter returned an invalid response")
        choices = body.get("choices")
        if not isinstance(choices, list) or not choices or not isinstance(choices[0], dict):
            raise ProviderError("OpenRouter response contained no completion")
        choice = choices[0]
        reason = choice.get("finish_reason")
        if reason in ("length", "content_filter"):
            raise ProviderError(f"OpenRouter completion stopped: {reason}")
        message = choice.get("message")
        if not isinstance(message, dict):
            raise ProviderError("OpenRouter returned an invalid completion message")
        if message.get("refusal"):
            raise ProviderError("OpenRouter model refused the request")
        content = message.get("content")
        if isinstance(content, list):
            parts = [part.get("text", "") for part in content if isinstance(part, dict)]
            if any(not isinstance(part, str) for part in parts):
                raise ProviderError("OpenRouter returned invalid completion text")
            content = "".join(parts)
        if not isinstance(content, str) or not content:
            raise ProviderError("OpenRouter returned empty structured output")
        try:
            data = json.loads(content)
        except json.JSONDecodeError as e:
            raise ProviderError("OpenRouter returned non-JSON output") from e
        if not isinstance(data, dict):
            raise ProviderError("OpenRouter structured output must be a JSON object")
        model, request_id = body.get("model"), body.get("id")
        if any(value is not None and not isinstance(value, str) for value in (model, request_id)):
            raise ProviderError("OpenRouter returned invalid completion metadata")

        usage = body.get("usage")
        if usage is None:
            usage = {}
        if not isinstance(usage, dict):
            raise ProviderError("OpenRouter returned invalid usage metadata")
        prompt_tokens, completion_tokens, reported_cost = usage.get("prompt_tokens"), usage.get("completion_tokens"), usage.get("cost")
        try:
            token_fields = (prompt_tokens, completion_tokens)
            if any(value is not None and type(value) not in (int, str) for value in token_fields):
                raise ValueError("invalid token count")
            input_tokens, output_tokens = (int(value) if value is not None else 0 for value in token_fields)
            if not all(0 <= value <= 2_147_483_647 for value in (input_tokens, output_tokens)):
                raise ValueError("token count out of range")
            if type(reported_cost) is bool:
                raise ValueError("invalid cost")
            cost = float(reported_cost) if reported_cost is not None else None
            if cost is not None and (not math.isfinite(cost) or cost < 0):
                raise ValueError("cost out of range")
        except (OverflowError, TypeError, ValueError) as e:
            raise ProviderError("OpenRouter returned invalid usage metadata") from e
        return AIResult(data=data, provider=self.name, model=model or self.model, request_id=request_id,
                        input_tokens=input_tokens, output_tokens=output_tokens,
                        latency_ms=int((time.monotonic() - t0) * 1000), raw_text=content, reported_cost_usd=cost)


class GeminiProvider:
    """Google Gemini via the google-genai SDK, using controlled generation (JSON schema)."""
    name = "gemini"

    # Keys not supported by Gemini's response_schema dialect.
    _UNSUPPORTED = frozenset({"additionalProperties", "$schema", "$id", "title", "definitions", "$defs"})

    def __init__(self, s: Settings) -> None:
        from google import genai
        self.model = s.ai_model or "gemini-3.1-flash-lite"
        self._client = genai.Client(api_key=s.gemini_api_key)
        self._timeout = s.ai_timeout_s

    @classmethod
    def _clean_schema(cls, schema: Any) -> Any:
        """Recursively remove JSON Schema keys unsupported by Gemini's dialect."""
        if isinstance(schema, dict):
            return {k: cls._clean_schema(v) for k, v in schema.items() if k not in cls._UNSUPPORTED}
        if isinstance(schema, list):
            return [cls._clean_schema(item) for item in schema]
        return schema

    def generate_structured(self, req: Request) -> AIResult:
        from google.genai import types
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
            except Exception as e:
                cls_name = type(e).__name__
                msg = str(e)
                if ("429" in msg or "quota" in msg.lower() or "rate" in msg.lower() or "503" in msg or "unavailable" in msg.lower() or "high demand" in msg.lower()) and attempt < 2:
                    time.sleep(2 ** (attempt + 1))
                    continue
                if "429" in msg or "quota" in msg.lower() or "rate" in msg.lower():
                    raise ProviderError("Gemini rate limit reached. Wait briefly and retry.", status_code=429) from e
                if "503" in msg or "unavailable" in msg.lower():
                    raise ProviderError("Gemini service temporarily overloaded. Please retry in a few seconds.", status_code=503) from e
                if "403" in msg or ("invalid" in msg.lower() and "key" in msg.lower()):
                    raise ProviderError("Gemini API key is invalid or lacks permission.", status_code=403) from e
                raise ProviderError(f"Gemini provider error: {cls_name}: {msg[:200]}") from e
        if resp is None:
            raise ProviderError("Gemini did not return a response.")
        latency = int((time.monotonic() - t0) * 1000)
        text = resp.text or ""
        if not text.strip():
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


def get_provider(settings: Settings | None = None) -> Provider:
    if _override is not None:
        return _override
    s = settings if settings is not None else get_settings()
    if s.ai_provider == "anthropic":
        return AnthropicProvider(s)
    if s.ai_provider == "openrouter":
        return OpenRouterProvider(s)
    if s.ai_provider == "gemini":
        return GeminiProvider(s)
    return MockProvider()
