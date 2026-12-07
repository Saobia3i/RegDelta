"""Reviewer decisions must persist even when a new AI draft exceeds budget."""
from dataclasses import replace

import pytest
from RegDelta_ops.ai import tasks
from RegDelta_ops.api.routers import regulatory
from RegDelta_ops.db import admin_session
from RegDelta_ops.models import AIRun, AuditEvent, RegulatoryFinding
from sqlalchemy import select

from .test_ai_and_review import Scripted


@pytest.mark.parametrize("budget,redrafted", [("job", False), ("tenant", False), ("available", True)])
def test_reject_preserves_decision_and_respects_redraft_budget(api, monkeypatch, budget, redrafted):
    tenant_id = api.ids["acme"]
    settings = replace(
        regulatory.get_settings(), ai_provider="gemini",
        ai_job_budget_usd=0.0 if budget == "job" else 1.0,
        ai_tenant_daily_budget_usd=0.0 if budget == "tenant" else 10.0,
    )
    monkeypatch.setattr(regulatory, "get_settings", lambda: settings)
    monkeypatch.setattr(tasks, "get_settings", lambda: settings)
    provider = Scripted(lambda _request: {
        "recommended_policy_change": "Review privileged access each month.",
        "remediation_task": "Record the approval in the access register.",
        "bangla_summary": "মাসে একবার প্রবেশাধিকার পর্যালোচনা করুন।",
    })
    provider_selections = []

    def select_provider():
        provider_selections.append(provider)
        return provider

    monkeypatch.setattr(regulatory, "get_provider", select_provider)
    with admin_session() as session:
        finding = RegulatoryFinding(
            tenant_id=tenant_id, row_id="redraft-budget-test", impact_status="needs_human_review",
            rationale="Review is required.", draft_policy_update="Review privileged access.",
        )
        session.add(finding)
        session.commit()
        finding_id = finding.id

    response = api.ok(
        "expert", "POST", f"/v1/regulatory/findings/{finding_id}/decision",
        json={"decision": "reject", "comment": "Set a review cadence.", "redraft_on_reject": True},
    )

    assert len(provider_selections) == provider.calls == int(redrafted)
    assert response["redrafted"] is redrafted
    assert response.get("redraft_skip_reason") == (None if redrafted else "budget_exhausted")
    assert response["finding"]["review_state"] == ("draft" if redrafted else "rejected")
    assert response["finding"]["reviewer_comment"] == "Set a review cadence."
    with admin_session() as session:
        persisted = session.get(RegulatoryFinding, finding_id)
        assert persisted.review_state == response["finding"]["review_state"]
        assert persisted.reviewer_comment == "Set a review cadence."
        assert persisted.revision_history[-1]["action"] == "reject"
        if not redrafted:
            assert persisted.draft_policy_update == "Review privileged access."
        events = session.scalars(select(AuditEvent.action).where(AuditEvent.target_id == str(finding_id))).all()
        assert "regulatory.finding.rejected" in events
        runs = session.scalars(select(AIRun).where(AIRun.task_type == "regulatory_draft_revision"))
        recorded = [run for run in runs if f"finding:{finding_id}" in run.input_refs]
        assert len(recorded) == int(redrafted)
