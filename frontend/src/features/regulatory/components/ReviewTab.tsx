import { useMemo, useState } from "react";
import { Banner, Button, Card, EmptyState, Skeleton } from "../../../components";
import { useToast } from "../../../ui";
import {
  describeDecision,
  filterFindings,
  sortForReview,
} from "../helpers";
import type { DecisionInput, DecisionOutcome } from "../hooks/useDecision";
import { useReviewKeyboard } from "../hooks/useReviewKeyboard";
import type {
  DecisionKind,
  FindingFilters,
  FindingRecord,
} from "../types";
import { ApproveDialog } from "./ApproveDialog";
import { EditFindingDialog } from "./EditFindingDialog";
import { RejectDialog } from "./RejectDialog";
import { ReviewDetail } from "./ReviewDetail";
import { ReviewFindingList } from "./ReviewFindingList";
import { ReviewFilters } from "./ReviewFilters";
import { ReviewHelpDialog } from "./ReviewHelpDialog";

const EMPTY_FILTERS: FindingFilters = {
  review: "all",
  impact: "all",
  changeType: "all",
  sampleOnly: false,
  query: "",
};

const FINDINGS_CAP = 100;

type DialogKind = "approve" | "edit" | "reject" | "help" | null;

interface ReviewTabProps {
  tenantReady: boolean;
  needsLogin: boolean;
  canReview: boolean;
  reviewerName: string;
  findings: FindingRecord[];
  findingsLoading: boolean;
  findingsError: string | null;
  selectedFindingId: string | null;
  onSelectFinding: (finding: FindingRecord) => void;
  decisionBusyId: string | null;
  decisionError: string | null;
  decisionNotice: string | null;
  decide: (
    finding: FindingRecord,
    decision: DecisionKind,
    input: DecisionInput
  ) => Promise<DecisionOutcome>;
  onReloadFindings: () => void;
  onNavigate: (tab: string) => void;
}

export function ReviewTab({
  tenantReady,
  needsLogin,
  canReview,
  reviewerName,
  findings,
  findingsLoading,
  findingsError,
  selectedFindingId,
  onSelectFinding,
  decisionBusyId,
  decisionError,
  decisionNotice,
  decide,
  onReloadFindings,
  onNavigate,
}: ReviewTabProps) {
  const toast = useToast();
  const [filters, setFilters] = useState<FindingFilters>(EMPTY_FILTERS);
  const [dialog, setDialog] = useState<DialogKind>(null);

  const ordered = useMemo(
    () => sortForReview(filterFindings(findings, filters)),
    [findings, filters]
  );
  const active =
    ordered.find((finding) => finding.id === selectedFindingId) ?? ordered[0] ?? null;
  const activeIndex = active ? ordered.findIndex((finding) => finding.id === active.id) : -1;
  const next =
    active && ordered.length > 1
      ? ordered[(activeIndex + 1) % ordered.length]
      : null;
  const busy = active ? decisionBusyId === active.id : false;

  function updateFilters(patch: Partial<FindingFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function open(kind: DialogKind) {
    if (!active || !canReview) return;
    setDialog(kind);
  }

  useReviewKeyboard({
    enabled: !dialog && !!active,
    findings: ordered,
    activeId: active?.id ?? null,
    onSelect: onSelectFinding,
    onApprove: () => open("approve"),
    onEdit: () => open("edit"),
    onReject: () => open("reject"),
    onHelp: () => setDialog("help"),
  });

  async function submit(
    kind: DecisionKind,
    input: DecisionInput
  ): Promise<boolean> {
    if (!active) return false;
    const outcome = await decide(active, kind, input);
    if (!outcome.saved || !outcome.result) {
      // A version conflict must be visible with its Reload action, so close
      // the dialog and leave the error banner on screen.
      if (outcome.conflict) setDialog(null);
      return false;
    }
    toast(describeDecision(kind, outcome.result));
    if (next) onSelectFinding(next);
    return true;
  }

  const needsReload = !!decisionError && /reload/i.test(decisionError);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div className="rd-hero-input-head">
        <div>
          <span className="rd-kicker">Steps 5–6 · Verify and approve each DRAFT</span>
          <h2>Review mapped findings</h2>
        </div>
        <Button size="sm" variant="secondary" onClick={() => setDialog("help")}>
          Keyboard help
        </Button>
      </div>

      {needsLogin && (
        <Banner tone="warning" title="Sign in required">
          Findings and review decisions are authenticated and tenant-scoped.
        </Banner>
      )}
      {!needsLogin && !tenantReady && (
        <Banner tone="warning" title="Workspace required">
          Select a workspace with the <code className="mono">ai.review</code> permission to review
          findings.
        </Banner>
      )}
      {!canReview && tenantReady && (
        <Banner tone="info" title="Read-only review">
          Your role can read findings but cannot save a decision. A reviewer with{" "}
          <code className="mono">ai.review</code> can approve, edit, or reject.
        </Banner>
      )}
      {findingsError && (
        <Banner
          tone="warning"
          title="Findings could not be loaded"
          action={
            <Button size="sm" variant="secondary" onClick={onReloadFindings}>
              Retry
            </Button>
          }
        >
          {findingsError}
        </Banner>
      )}
      {decisionNotice && (
        <Banner tone="info" title="Review decision saved">
          {decisionNotice}
        </Banner>
      )}
      {decisionError && (
        <Banner
          tone="warning"
          title="Review decision not saved"
          action={
            needsReload ? (
              <Button size="sm" variant="secondary" onClick={onReloadFindings}>
                Reload findings
              </Button>
            ) : undefined
          }
        >
          {decisionError}
        </Banner>
      )}
      {findings.length >= FINDINGS_CAP && (
        <Banner tone="info" title="Queue capped at 100 findings">
          The findings endpoint returns the newest {FINDINGS_CAP} findings. Older findings are not
          in this queue.
        </Banner>
      )}

      {findingsLoading && !findings.length ? (
        <Card>
          <Skeleton lines={6} />
        </Card>
      ) : findings.length === 0 ? (
        <Card>
          <EmptyState
            message="No findings exist yet. Run policy impact mapping to create DRAFT findings for review."
            actionLabel="Go to Impact"
            onAction={() => onNavigate("impact")}
          />
        </Card>
      ) : (
        <div className="rd-review-layout">
          <aside className="rd-review-rail" aria-label="Review queue">
            <ReviewFilters
              filters={filters}
              total={findings.length}
              shown={ordered.length}
              onChange={updateFilters}
              onClear={() => setFilters(EMPTY_FILTERS)}
            />
            <ReviewFindingList
              findings={ordered}
              activeId={active?.id ?? null}
              onSelect={onSelectFinding}
              onClearFilters={() => setFilters(EMPTY_FILTERS)}
            />
          </aside>
          <div className="rd-review-main">
            {active ? (
              <ReviewDetail
                finding={active}
                canReview={canReview}
                busy={busy}
                onApprove={() => open("approve")}
                onEdit={() => open("edit")}
                onReject={() => open("reject")}
                onHelp={() => setDialog("help")}
              />
            ) : (
              <Card>
                <EmptyState
                  message="No finding matches the selected review filters."
                  actionLabel="Clear filters"
                  onAction={() => setFilters(EMPTY_FILTERS)}
                />
              </Card>
            )}
          </div>
        </div>
      )}

      {active && (
        <>
          <ApproveDialog
            open={dialog === "approve"}
            finding={active}
            reviewerName={reviewerName}
            busy={busy}
            error={dialog === "approve" ? decisionError : null}
            onClose={() => setDialog(null)}
            onConfirm={(comment) => submit("approve", { comment })}
          />
          <EditFindingDialog
            open={dialog === "edit"}
            finding={active}
            busy={busy}
            error={dialog === "edit" ? decisionError : null}
            onClose={() => setDialog(null)}
            onConfirm={(policyUpdate, remediationTask) =>
              submit("edit", {
                comment: "",
                editedPolicyUpdate: policyUpdate,
                editedRemediationTask: remediationTask,
              })
            }
          />
          <RejectDialog
            open={dialog === "reject"}
            finding={active}
            busy={busy}
            error={dialog === "reject" ? decisionError : null}
            onClose={() => setDialog(null)}
            onConfirm={(comment, redraftOnReject) =>
              submit("reject", { comment, redraftOnReject })
            }
          />
        </>
      )}

      <ReviewHelpDialog open={dialog === "help"} onClose={() => setDialog(null)} />
    </div>
  );
}
