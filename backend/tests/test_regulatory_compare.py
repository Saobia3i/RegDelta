from pathlib import Path

import pytest
from RegDelta_ops.services.regulatory_compare import compare_frameworks

SHORT = "Review access permissions quarterly."
EXPANDED = "Review access permissions quarterly and revoke stale access immediately."


@pytest.mark.parametrize(
    ("new_id", "old_text", "new_text", "expected_type"),
    [
        ("PR.AC-1", SHORT, EXPANDED, "unclear"),
        ("PR.AA-01", SHORT, EXPANDED, "unclear"),
        ("PR.AA-01", EXPANDED, SHORT, "unclear"),
        ("PR.AA-01", SHORT, SHORT, "renumbered"),
        ("PR.AC-1", SHORT, SHORT, "unchanged"),
    ],
)
def test_compare_distinguishes_coverage_from_renumbering(new_id, old_text, new_text, expected_type):
    result = compare_frameworks({"frameworkSubcategories": {
        "csf11": [{"id": "PR.AC-1", "text": old_text}],
        "csf20": [{"id": new_id, "text": new_text}],
    }})

    item, = result["changes"]
    assert item["change_type"] == expected_type
    assert item["similarity"] == 1
    assert item["unclear_for_review"] is (expected_type == "unclear")
    if expected_type == "unclear":
        assert "longer section" in item["reason"]
        assert item["word_diff"]


@pytest.mark.parametrize(("wording", "expected_type"), [("may", "unclear"), ("must not", "unclear"), ("shall", "renumbered")])
def test_compare_flags_changed_obligation_words(wording, expected_type):
    result = compare_frameworks({"frameworkSubcategories": {
        "csf11": [{"id": "PR.AC-1", "text": "Service accounts must rotate production access keys every ninety days."}],
        "csf20": [{"id": "PR.AA-01", "text": f"Service accounts {wording} rotate production access keys every ninety days."}],
    }})
    item, = result["changes"]
    assert item["change_type"] == expected_type
    if expected_type == "unclear":
        assert "obligation" in item["reason"]


def test_uploaded_nist_data_protection_change_is_flagged(api):
    reference_pdf = Path(__file__).resolve().parents[2] / "frontend/public/recording-input/NIST-CSF-2.0.pdf"
    result = api.ok(
        "lead", "POST", "/v1/regulatory/compare-framework-upload",
        data={"tenant_id": str(api.ids["acme"])},
        files={"file": (reference_pdf.name, reference_pdf.read_bytes(), "application/pdf")},
    )

    assert result["input"]["parsed_sections"] == 106
    item = next(
        change for change in result["changes"]
        if [section["id"] for section in change["old_sections"]] == ["PR.DS-1"]
        and [section["id"] for section in change["new_sections"]] == ["PR.DS-01"]
    )
    assert item["change_type"] == "unclear"
    assert item["unclear_for_review"] is True
    assert "50%" in item["reason"]
    assert any("confidentiality, integrity, and availability" in diff["new_text"] for diff in item["word_diff"])
