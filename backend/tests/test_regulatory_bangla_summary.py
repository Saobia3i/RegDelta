"""Bangla summary behavior at the model boundary and through the regulatory API."""
from dataclasses import replace

import pytest
from RegDelta_ops.api.routers import regulatory

from .test_ai_and_review import Scripted

NATURAL_BANGLA = "NIST CSF 2.0-এর PR.AA-01 অনুযায়ী, প্রতি 30 দিনে MFA ব্যবহারের তথ্য পর্যালোচনা করুন।"
UNAVAILABLE_UPLOAD = "বাংলা সারাংশ পাওয়া যায়নি। যাচাই করা উদ্ধৃতিসহ ইংরেজি সারাংশটি দেখুন।"
UNAVAILABLE_IMPACT = "বাংলা সারাংশ পাওয়া যায়নি। প্রতিটি ফলাফল মূল নীতিমালার সঙ্গে মিলিয়ে দেখুন।"
WRONG_LANGUAGE = "Please review the account and confirm that the evidence is current. নথি"


@pytest.fixture
def scripted_provider(monkeypatch):
    def configure(generate):
        provider = Scripted(generate)
        settings = replace(regulatory.get_settings(), ai_provider="gemini")
        monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
        monkeypatch.setattr(regulatory, "get_provider", lambda: provider)
        return provider
    return configure


@pytest.mark.parametrize("bangla,expected,needs_review", [
    (NATURAL_BANGLA, NATURAL_BANGLA, False),
    (f"  {NATURAL_BANGLA}  ", NATURAL_BANGLA, False),
    (WRONG_LANGUAGE, UNAVAILABLE_UPLOAD, True),
    ("Proti mashe access review korun.", UNAVAILABLE_UPLOAD, True),
    ("हर महीने प्रवेश की समीक्षा करें।", UNAVAILABLE_UPLOAD, True),
    ("NIST CSF 2.0, PR.AA-01, MFA, 30", UNAVAILABLE_UPLOAD, True),
    ("১২৩।", UNAVAILABLE_UPLOAD, True),
    ("  ", UNAVAILABLE_UPLOAD, True),
    (None, UNAVAILABLE_UPLOAD, True),
    (["প্রমাণ যাচাই করুন।"], UNAVAILABLE_UPLOAD, True),
])
def test_upload_keeps_verified_summary_when_bangla_is_unusable(
    api, scripted_provider, bangla, expected, needs_review,
):
    source = "Review MFA records every 30 days."

    def generate(request):
        assert "Bangladesh" in request.system
        assert "Bangla script" in request.system
        assert "করতে হবে for required actions" in request.system
        assert "করতে পারেন for optional actions" in request.system
        assert "একাধিক উপায়ে পরিচয় যাচাই (MFA)" in request.system
        assert "preserve identifiers" in request.system
        assert "quotations verbatim" in request.system
        return {
            "summary": source,
            "bangla_summary": bangla,
            "summary_citation_ids": ["C1"],
            "key_actions": [{"action": "Review MFA records", "owner_suggestion": "IT", "citation_ids": ["C1"]}],
            "citations": [{"id": "C1", "page": 1, "quote": source, "supports": "Review cadence"}],
            "needs_human_review": False,
        }

    provider = scripted_provider(generate)
    response = api.ok(
        "lead", "POST", "/v1/regulatory/analyze-upload",
        data={"tenant_id": str(api.ids["acme"])},
        files={"file": ("access.txt", source.encode(), "text/plain")},
    )

    result = response["result"]
    assert result["summary"] == source
    assert result["bangla_summary"] == expected
    assert result["citations"][0]["quote"] == source
    assert result["needs_human_review"] is needs_review
    assert result["summary_evidence"]["needs_human_review"] is False
    assert provider.calls == 1


@pytest.mark.parametrize("bangla", [NATURAL_BANGLA, None])
def test_bangla_summary_is_withheld_when_its_citations_do_not_verify(api, scripted_provider, bangla):
    source = "Review MFA records every 30 days."
    unrelated = "Retain signed approvals."

    scripted_provider(lambda _request: {
        "summary": source,
        "bangla_summary": bangla,
        "summary_citation_ids": ["C1"],
        "key_actions": [{"action": "Retain approvals", "owner_suggestion": "IT", "citation_ids": ["C2"]}],
        "citations": [
            {"id": "C1", "page": 2, "quote": source, "supports": "Review cadence"},
            {"id": "C2", "page": 1, "quote": unrelated, "supports": "Retention"},
        ],
        "needs_human_review": False,
    })

    response = api.ok(
        "lead", "POST", "/v1/regulatory/analyze-upload",
        data={"tenant_id": str(api.ids["acme"])},
        files={"file": ("access.txt", f"{source}\n{unrelated}".encode(), "text/plain")},
    )
    result = response["result"]
    assert result["summary"] is None
    assert result["bangla_summary"] is None
    assert result["key_actions"][0]["citation_ids"] == ["C2"]
    assert result["needs_human_review"] is True


@pytest.mark.parametrize("bangla,expected", [
    (NATURAL_BANGLA, NATURAL_BANGLA),
    (WRONG_LANGUAGE, UNAVAILABLE_IMPACT),
    (None, UNAVAILABLE_IMPACT),
])
def test_policy_impact_returns_bangla_or_an_honest_fallback(api, scripted_provider, bangla, expected):
    def generate(request):
        assert "Bangla script" in request.system
        assert "prioritize what the reviewer should check next" in request.system
        return {
            "summary": "Check the policy evidence.",
            "bangla_summary": bangla,
            "changes": [],
            "borderline_classifications": [],
        }

    scripted_provider(generate)
    result = api.ok(
        "lead", "POST", "/v1/regulatory/analyze-impact",
        data={"tenant_id": str(api.ids["acme"]), "policy_text": "MFA usage is reviewed every month."},
    )["result"]

    assert result["bangla_summary"] == expected
    assert result["summary"] == "Check the policy evidence."
    assert result["changes"]
