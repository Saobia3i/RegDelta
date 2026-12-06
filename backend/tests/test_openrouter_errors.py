"""Exercise the real OpenRouter adapter using a local mocked HTTP transport."""
import hashlib
from dataclasses import replace

import httpx
import pytest
from RegDelta_ops.ai.provider import OpenRouterProvider, ProviderError, Request
from RegDelta_ops.api.routers import regulatory

from .test_ai_and_review import Scripted, runs_for

REQUEST = Request(task_type="document_summary", system="Summarize the file.", user="Access policy.", schema={})
COMPLETION = {"choices": [{"message": {"content": '{"summary": "Review access."}'}}]}


@pytest.fixture
def use_openrouter_transport(monkeypatch):
    def configure(handler):
        client = httpx.Client(transport=httpx.MockTransport(handler))
        monkeypatch.setattr(httpx, "post", client.post)
        return client

    return configure


@pytest.mark.parametrize("payload", [
    [],
    {"choices": {"0": {"message": {"content": "{}"}}}},
    {"choices": [{"message": "broken"}]},
    {"choices": [{"message": {"content": [{"text": 123}]}}]},
    {"choices": [{"message": {"content": "[]"}}]},
    {**COMPLETION, "usage": []},
    {**COMPLETION, "usage": {"prompt_tokens": "unknown"}},
    {**COMPLETION, "usage": {"completion_tokens": -5}},
    {**COMPLETION, "usage": {"completion_tokens": 2_147_483_648}},
    {**COMPLETION, "usage": {"prompt_tokens": True}},
    {**COMPLETION, "usage": {"prompt_tokens": 1.2}},
    {**COMPLETION, "usage": {"cost": "NaN"}},
    {**COMPLETION, "usage": {"cost": -5}},
    {**COMPLETION, "usage": {"cost": True}},
    {**COMPLETION, "model": {"name": "unexpected"}},
    {**COMPLETION, "id": ["unexpected"]},
])
def test_malformed_openrouter_completion_raises_typed_error(use_openrouter_transport, payload):
    provider = OpenRouterProvider(regulatory.get_settings())
    with use_openrouter_transport(lambda _request: httpx.Response(200, json=payload)):
        with pytest.raises(ProviderError) as error:
            provider.generate_structured(REQUEST)
    assert error.value.status_code == 502


@pytest.mark.parametrize("content", ['{"summary": "Review access."}', [{"text": '{"summary": "Review access."}'}]])
def test_valid_openrouter_content_and_usage_are_preserved(use_openrouter_transport, content):
    provider = OpenRouterProvider(regulatory.get_settings())
    response_data = {
        "id": "run-1", "model": "test-model",
        "choices": [{"message": {"content": content}}],
        "usage": {"prompt_tokens": "21", "completion_tokens": 8, "cost": "0.012"},
    }
    with use_openrouter_transport(lambda _request: httpx.Response(200, json=response_data)):
        result = provider.generate_structured(REQUEST)

    assert result.data == {"summary": "Review access."}
    assert (result.model, result.request_id) == ("test-model", "run-1")
    assert (result.input_tokens, result.output_tokens, result.reported_cost_usd) == (21, 8, 0.012)


@pytest.mark.parametrize("transport_error,expected_status", [
    (httpx.ConnectError, 503),
    (httpx.ReadError, 503),
    (httpx.RemoteProtocolError, 503),
    (httpx.ConnectTimeout, 504),
    (httpx.LocalProtocolError, 502),
])
def test_openrouter_classifies_transport_failure(use_openrouter_transport, transport_error, expected_status):
    provider = OpenRouterProvider(regulatory.get_settings())

    def fail(request):
        raise transport_error("synthetic transport failure", request=request)

    with use_openrouter_transport(fail):
        with pytest.raises(ProviderError) as error:
            provider.generate_structured(REQUEST)
    assert error.value.status_code == expected_status


def test_document_upload_falls_back_when_openrouter_connection_fails(
    api, monkeypatch, use_openrouter_transport,
):
    source = "Review offboarding records monthly."
    settings = replace(
        regulatory.get_settings(), ai_provider="openrouter", ai_model="primary-test",
        document_fallback_provider="gemini", document_fallback_model="backup-test",
    )
    primary = OpenRouterProvider(settings)
    backup = Scripted(lambda _request: {
        "summary": source,
        "bangla_summary": "প্রতি মাসে নথি পর্যালোচনা করুন।",
        "summary_citation_ids": ["C1"],
        "key_actions": [{"action": "Review records", "owner_suggestion": "IT", "citation_ids": ["C1"]}],
        "citations": [{"id": "C1", "page": 1, "quote": source, "supports": "Offboarding records"}],
        "needs_human_review": True,
    })
    backup.name, backup.model = "gemini", "backup-test"
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(regulatory, "get_provider", lambda config=None: primary if config is None else backup)

    def fail(request):
        raise httpx.ConnectError("synthetic connection outage", request=request)

    with use_openrouter_transport(fail):
        response = api(
            "lead", "POST", "/v1/regulatory/analyze-upload",
            data={"tenant_id": str(api.ids["acme"])},
            files={"file": ("source.txt", source.encode(), "text/plain")},
        )

    assert response.status_code == 200, response.text
    assert response.json()["run"]["provider"] == "gemini"
    assert response.json()["result"]["citations"][0]["quote"] == source
    assert backup.calls == 1
    runs = {run.provider: run for run in runs_for("sha256:" + hashlib.sha256(source.encode()).hexdigest())}
    assert runs["openrouter"].status == "failed"
    assert runs["gemini"].status == "succeeded"


def test_document_upload_records_malformed_openrouter_response(
    api, monkeypatch, use_openrouter_transport,
):
    source = b"Retain signed review records."
    settings = replace(
        regulatory.get_settings(), ai_provider="openrouter", ai_model="primary-test",
        document_fallback_provider="gemini", document_fallback_model="backup-test",
    )
    primary = OpenRouterProvider(settings)
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)

    def select_provider(config=None):
        assert config is None, "Malformed output must not trigger a backup provider."
        return primary

    monkeypatch.setattr(regulatory, "get_provider", select_provider)
    with use_openrouter_transport(lambda _request: httpx.Response(200, json=[])):
        response = api(
            "lead", "POST", "/v1/regulatory/analyze-upload",
            data={"tenant_id": str(api.ids["acme"])},
            files={"file": ("source.txt", source, "text/plain")},
        )

    assert response.status_code == 502, response.text
    runs = runs_for("sha256:" + hashlib.sha256(source).hexdigest())
    assert [(run.provider, run.status) for run in runs] == [("openrouter", "failed")]
