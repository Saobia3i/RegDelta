from collections import Counter
from dataclasses import replace

from RegDelta_ops.ai.provider import AIResult, Request
from RegDelta_ops.api.routers import regulatory
from RegDelta_ops.services.regulatory_compare import compare_frameworks


def test_policy_impact_review_counts_follow_returned_classifications(api, monkeypatch):
    original = compare_frameworks(regulatory.NIST_CROSSWALK)
    pending = next(change for change in original["changes"] if change["change_type"] == "unclear")
    settled = next(change for change in original["changes"] if change["change_type"] == "renumbered")

    def pair(change):
        return change["old_sections"][0]["id"], change["new_sections"][0]["id"]

    class ReviewedModel:
        name, model = "gemini", "review-fixture"

        def generate_structured(self, _request: Request) -> AIResult:
            labels = [
                {"old_id": old_id, "new_id": new_id, "classification": "changed", "rationale": "Review found revised wording."}
                for old_id, new_id in (pair(pending), pair(settled))
            ]
            return AIResult(data={"changes": [], "borderline_classifications": labels}, provider=self.name, model=self.model)

    settings = replace(regulatory.get_settings(), ai_provider="gemini")
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(regulatory, "get_provider", lambda **_options: ReviewedModel())
    reply = api.ok(
        "lead", "POST", "/v1/regulatory/analyze-impact",
        data={"tenant_id": str(api.ids["acme"]), "policy_text": "Review access permissions every quarter."},
    )["framework_comparison"]

    returned = {pair(change): change for change in reply["changes"] if change["old_sections"] and change["new_sections"]}
    assert returned[pair(pending)]["change_type"] == "changed"
    assert returned[pair(pending)]["unclear_for_review"] is False
    assert returned[pair(settled)]["classification_source"] == "code"
    assert reply["counts"] == Counter(change["change_type"] for change in reply["changes"])
    assert reply["metrics"]["unclear_count"] == original["metrics"]["unclear_count"] - 1
    for metric in ("precision", "recall", "predicted_relationships"):
        assert reply["metrics"][metric] == original["metrics"][metric]
