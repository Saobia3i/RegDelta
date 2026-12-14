from types import SimpleNamespace

import pytest
from google import genai
from google.genai import errors
from httpx2 import ReadTimeout
from RegDelta_ops.ai.provider import GeminiProvider, ProviderError, Request
from RegDelta_ops.config import ConfigError, Settings, get_settings


def test_provider_timeout_can_be_configured(monkeypatch):
    monkeypatch.setenv("RegDelta_AI_TIMEOUT_S", "17")
    monkeypatch.setenv("RegDelta_AI_PROVIDER", "ollama")
    monkeypatch.setenv("RegDelta_REGULATORY_WATCH_DIR", "/tmp/regulatory-watch")
    settings = get_settings()
    assert settings.ai_timeout_s == 17
    assert settings.ai_provider == "ollama"
    assert settings.regulatory_watch_dir == "/tmp/regulatory-watch"
    monkeypatch.setenv("RegDelta_AI_TIMEOUT_S", "0")
    with pytest.raises(ConfigError, match="RegDelta_AI_TIMEOUT_S"):
        get_settings()


def test_gemini_enforces_timeout_and_exposes_it_for_fallback(monkeypatch):
    options = {}

    def generate(**_kwargs):
        raise ReadTimeout("scripted timeout")

    def fake_client(**kwargs):
        options.update(kwargs)
        return SimpleNamespace(models=SimpleNamespace(generate_content=generate))

    monkeypatch.setattr(genai, "Client", fake_client)
    provider = GeminiProvider(Settings(ai_timeout_s=17))
    assert options["http_options"].timeout == 17_000
    assert options["http_options"].retry_options.attempts == 1
    with pytest.raises(ProviderError) as failure:
        provider.generate_structured(Request(task_type="test", system="Test", user="Test", schema={}))
    assert failure.value.status_code == 504


@pytest.mark.parametrize(("status", "expected", "attempts"), [(429, 429, 3), (503, 503, 3), (401, 401, 1), (400, 502, 1), (504, 504, 1)])
def test_gemini_uses_service_status_to_bound_retries(monkeypatch, status, expected, attempts):
    calls = []

    def generate(**_kwargs):
        calls.append(status)
        raise errors.APIError(status, {"error": {"message": "Generate request failed"}})

    monkeypatch.setattr(genai, "Client", lambda **_kwargs: SimpleNamespace(models=SimpleNamespace(generate_content=generate)))
    monkeypatch.setattr("RegDelta_ops.ai.provider.time.sleep", lambda _seconds: None)
    provider = GeminiProvider(Settings())
    with pytest.raises(ProviderError) as failure:
        provider.generate_structured(Request(task_type="test", system="Test", user="Test", schema={}))
    assert failure.value.status_code == expected
    assert len(calls) == attempts
