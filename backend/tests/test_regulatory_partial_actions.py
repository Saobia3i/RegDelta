"""A malformed action should not discard independent verified draft items."""
from dataclasses import replace

import pytest
from RegDelta_ops.api.routers import regulatory

from .test_ai_and_review import Scripted


@pytest.mark.parametrize(
    "malformed_actions,include_valid_action,valid_quote,expected_status,omitted_count",
    [
        ([None], True, True, 200, 1),
        ([{"action": "   ", "owner_suggestion": "IT"}], True, True, 200, 1),
        ([{"action": "Review accounts", "owner_suggestion": ["IT"]}], True, True, 200, 1),
        ([{"action": "Review accounts"}], False, True, 200, 1),
        ([], False, True, 200, 0),
        ([None], True, False, 502, 1),
        ([None, "Review accounts"], True, True, 200, 2),
    ],
)
def test_upload_keeps_verified_content_when_an_action_is_malformed(
    api, monkeypatch, malformed_actions, include_valid_action, valid_quote, expected_status, omitted_count,
):
    source = b"Review privileged accounts quarterly."
    actions = list(malformed_actions)
    if include_valid_action:
        actions.append({"action": "Review accounts quarterly", "owner_suggestion": "IT", "citation_ids": ["C1"]})
    provider = Scripted(lambda _request: {
        "summary": "Review accounts regularly.",
        "bangla_summary": "নিয়মিত অ্যাকাউন্ট পর্যালোচনা করুন।",
        "summary_citation_ids": ["C1"],
        "needs_human_review": False,
        "key_actions": actions,
        "citations": [{
            "id": "C1", "page": 1 if valid_quote else 9, "quote": source.decode(), "supports": "Periodic review",
        }],
    })
    settings = replace(regulatory.get_settings(), ai_provider="gemini")
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(regulatory, "get_provider", lambda: provider)

    response = api(
        "lead", "POST", "/v1/regulatory/analyze-upload",
        data={"tenant_id": str(api.ids["acme"])},
        files={"file": ("review.txt", source, "text/plain")},
    )

    assert response.status_code == expected_status, response.text
    assert provider.calls == 1
    if expected_status == 502:
        assert "none of its cited quotes" in response.json()["detail"]
    else:
        draft = response.json()["result"]
        assert draft["summary"] == "Review accounts regularly."
        assert draft["summary_evidence"]["citation_ids"] == ["C1"]
        assert draft["needs_human_review"] is True
        assert draft["omitted_action_count"] == omitted_count
        assert len(draft["key_actions"]) == int(include_valid_action)
        if include_valid_action:
            assert draft["key_actions"][0]["citation_ids"] == ["C1"]
            assert not draft["key_actions"][0]["needs_human_review"]


def test_omitted_action_cannot_keep_an_otherwise_unused_citation():
    source = "Review privileged accounts quarterly. Review partner accounts monthly."
    draft, repairable = regulatory._verify_document_summary({
        "summary": "Review privileged accounts.",
        "bangla_summary": "সুবিধাপ্রাপ্ত অ্যাকাউন্ট পর্যালোচনা করুন।",
        "summary_citation_ids": ["C1"],
        "needs_human_review": False,
        "key_actions": [
            {"action": "Review privileged accounts", "owner_suggestion": "IT", "citation_ids": ["C1"]},
            {"action": "", "owner_suggestion": "IT", "citation_ids": ["C2"]},
        ],
        "citations": [
            {"id": "C1", "page": 1, "quote": "Review privileged accounts quarterly.", "supports": "Access review"},
            {"id": "C2", "page": 1, "quote": "Review partner accounts monthly.", "supports": "Partner review"},
        ],
    }, [{"page": 1, "text": source}])

    assert [citation["id"] for citation in draft["citations"]] == ["C1"]
    assert draft["omitted_action_count"] == 1
    assert repairable == {}
