import { useState } from "react";
import { ApiError } from "../../../api";
import { regulatoryApi } from "../api";
import { describeDecision } from "../helpers";
import { useRegulatory } from "../state/RegulatoryProvider";
import type { DecisionKind, DecisionResult, FindingRecord } from "../types";

export interface DecisionInput {
  comment: string;
  editedPolicyUpdate?: string;
  editedRemediationTask?: string;
  redraftOnReject?: boolean;
}

export interface DecisionOutcome {
  saved: boolean;
  conflict: boolean;
  result: DecisionResult | null;
}

const CONFLICT_MESSAGE = "Someone else changed this finding. Reload to see the latest.";

export function useDecision() {
  const { dispatch } = useRegulatory();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function decide(
    finding: FindingRecord,
    decision: DecisionKind,
    input: DecisionInput
  ): Promise<DecisionOutcome> {
    if (decision === "reject" && input.comment.trim().length < 10) {
      setError("A rejection comment of at least 10 characters is required.");
      return { saved: false, conflict: false, result: null };
    }
    setBusyId(finding.id);
    setError(null);
    setNotice(null);
    try {
      const result = await regulatoryApi.decideFinding(finding.id, {
        decision,
        comment: input.comment,
        expected_version: finding.version,
        edited_policy_update:
          decision === "edit" ? input.editedPolicyUpdate ?? finding.draft_policy_update : undefined,
        edited_remediation_task:
          decision === "edit" ? input.editedRemediationTask ?? finding.remediation_task : undefined,
        redraft_on_reject: decision === "reject" ? input.redraftOnReject ?? true : undefined,
      });
      dispatch({ type: "finding", finding: result.finding });
      setNotice(describeDecision(decision, result));
      return { saved: true, conflict: false, result };
    } catch (reason) {
      const conflict = reason instanceof ApiError && reason.status === 409;
      setError(
        conflict
          ? CONFLICT_MESSAGE
          : reason instanceof Error
            ? reason.message
            : "Could not save review decision."
      );
      return { saved: false, conflict, result: null };
    } finally {
      setBusyId(null);
    }
  }

  return { busyId, error, notice, decide };
}
