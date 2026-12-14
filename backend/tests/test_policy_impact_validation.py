from dataclasses import replace

import pytest
from RegDelta_ops.ai.provider import AIResult, Request
from RegDelta_ops.api.routers import regulatory

POLICY = "The security team reviews user access permissions every quarter."


@pytest.mark.parametrize(
    ("changes", "expected_note"),
    [
        ({"confidence": "high"}, "confidence"),
        ({"confidence": "NaN"}, "confidence"),
        ({"confidence": True}, "confidence"),
        ({"confidence": 1.5}, "confidence"),
        ({"policy_quote_page": True}, "quote"),
        ({"impact_status": ["evidence_found"]}, "status"),
    ],
)
def test_malformed_impact_finding_requires_review_without_hiding_valid_findings(api, monkeypatch, changes, expected_note):
    suspect, valid = (item["rowId"] for item in regulatory._rank_transitions(POLICY)[:2])

    class ScriptedImpact:
        name, model = "gemini", "impact-validation-fixture"

        def generate_structured(self, _request: Request) -> AIResult:
            base = {
                "impact_status": "evidence_found", "rationale": "The policy states the review cadence.",
                "confidence": 0.75, "policy_quote": POLICY, "policy_quote_page": 1,
                "recommended_policy_change": "Review the access policy.", "remediation_task": "Review access controls.",
            }
            return AIResult(data={"changes": [
                {**base, "row_id": suspect, **changes},
                {**base, "row_id": valid},
                {**base, "row_id": ["invalid row id"]},
            ]}, provider=self.name, model=self.model)

    settings = replace(regulatory.get_settings(), ai_provider="gemini")
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(regulatory, "get_provider", lambda **_options: ScriptedImpact())
    response = api.ok(
        "lead", "POST", "/v1/regulatory/analyze-impact",
        data={"tenant_id": str(api.ids["acme"]), "policy_text": POLICY},
    )
    findings = {item["row_id"]: item for item in response["result"]["changes"]}
    flagged = findings[suspect]
    assert flagged["impact_status"] == "needs_human_review"
    assert expected_note in flagged["verification_note"].lower()
    if expected_note == "confidence":
        assert flagged["confidence"] == 0
    if expected_note == "quote":
        assert flagged["policy_quote"] == "" and flagged["policy_quote_page"] is None
    assert findings[valid]["impact_status"] == "evidence_found"
    assert findings[valid]["policy_quote"] == POLICY
    assert findings[valid]["confidence"] == 0.75
