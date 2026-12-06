"""Connection failure classification for the Gemini and Anthropic SDKs."""
from dataclasses import replace
from types import SimpleNamespace

import anthropic
import httpx
import httpx2
import pytest
from google import genai
from RegDelta_ops.ai.provider import AnthropicProvider, GeminiProvider, ProviderError, Request
from RegDelta_ops.api.routers import regulatory

from .test_ai_and_review import Scripted

REQUEST = Request(task_type="summary", system="Summarize this.", user="Access policy.", schema={})


def make_failing_sdk_provider(monkeypatch, provider_name, error):
    calls = []

    def fail(**_kwargs):
        calls.append(True)
        raise error

    if provider_name == "gemini":
        monkeypatch.setattr(genai, "Client", lambda **_kwargs: SimpleNamespace(
            models=SimpleNamespace(generate_content=fail),
        ))
        return GeminiProvider(regulatory.get_settings()), calls
    monkeypatch.setattr(anthropic, "Anthropic", lambda **_kwargs: SimpleNamespace(
        messages=SimpleNamespace(create=fail),
    ))
    return AnthropicProvider(regulatory.get_settings()), calls


@pytest.mark.parametrize("error_type,expected_status", [
    (httpx.ConnectError, 503),
    (httpx2.ConnectError, 503),
    (httpx.RemoteProtocolError, 503),
    (httpx2.RemoteProtocolError, 503),
    (httpx.ReadTimeout, 504),
    (httpx2.LocalProtocolError, 502),
])
def test_gemini_classifies_transport_errors(monkeypatch, error_type, expected_status):
    provider, calls = make_failing_sdk_provider(monkeypatch, "gemini", error_type("Test transport failure"))
    with pytest.raises(ProviderError) as error:
        provider.generate_structured(REQUEST)

    assert error.value.status_code == expected_status
    assert len(calls) == 1


@pytest.mark.parametrize("error_type,expected_status", [
    (anthropic.APIConnectionError, 503),
    (anthropic.APITimeoutError, 504),
])
def test_anthropic_distinguishes_connection_failure_and_timeout(monkeypatch, error_type, expected_status):
    request = httpx.Request("POST", "https://example.invalid")
    provider, calls = make_failing_sdk_provider(monkeypatch, "anthropic", error_type(request=request))
    with pytest.raises(ProviderError) as error:
        provider.generate_structured(REQUEST)

    assert error.value.status_code == expected_status
    assert len(calls) == 1


@pytest.mark.parametrize("provider_name", ["gemini", "anthropic"])
def test_upload_uses_backup_on_sdk_connection_error(api, monkeypatch, provider_name):
    error = (
        httpx2.ConnectError("Test connection failure")
        if provider_name == "gemini"
        else anthropic.APIConnectionError(request=httpx.Request("POST", "https://example.invalid"))
    )
    primary, calls = make_failing_sdk_provider(monkeypatch, provider_name, error)
    settings = replace(
        regulatory.get_settings(), ai_provider=provider_name,
        document_fallback_provider="openrouter", document_fallback_model="backup-model",
    )
    source = "Review signed approvals every month."
    backup = Scripted(lambda _request: {
        "summary": source,
        "bangla_summary": "প্রতি মাসে অনুমোদন পর্যালোচনা করুন।",
        "summary_citation_ids": ["C1"],
        "key_actions": [{"action": "Review approvals", "owner_suggestion": "IT", "citation_ids": ["C1"]}],
        "citations": [{"id": "C1", "page": 1, "quote": source, "supports": "Monthly review"}],
        "needs_human_review": True,
    })
    backup.name, backup.model = "openrouter", "backup-model"
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(regulatory, "get_provider", lambda config=None: primary if config is None else backup)

    response = api(
        "lead", "POST", "/v1/regulatory/analyze-upload",
        data={"tenant_id": str(api.ids["acme"])},
        files={"file": ("approvals.txt", source.encode(), "text/plain")},
    )

    assert response.status_code == 200, response.text
    assert (len(calls), backup.calls) == (1, 1)
    assert response.json()["run"]["provider"] == "openrouter"
    assert response.json()["result"]["citations"][0]["quote"] == source
