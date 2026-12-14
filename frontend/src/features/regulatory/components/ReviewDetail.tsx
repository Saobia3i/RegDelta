import {
  Badge,
  Banner,
  Button,
  ChangeTypeChip,
  QuoteBlock,
  StatusChip,
} from "../../../components";
import {
  findingReadiness,
  formatTimestamp,
  reviewStateLabel,
} from "../helpers";
import type { FindingRecord } from "../types";

interface ReviewDetailProps {
  finding: FindingRecord;
  canReview: boolean;
  busy: boolean;
  onApprove: () => void;
  onEdit: () => void;
  onReject: () => void;
  onHelp: () => void;
}

export function ReviewDetail({
  finding,
  canReview,
  busy,
  onApprove,
  onEdit,
  onReject,
  onHelp,
}: ReviewDetailProps) {
  const readiness = findingReadiness(finding);
  const requiresPolicyQuote =
    finding.impact_status === "evidence_found" || finding.impact_status === "conflict";

  return (
    <article className="rd-review-detail" aria-label="Selected finding">
      <header className="rd-review-detail__head">
        <div>
          <span className="rd-kicker">
            {finding.old_id || "—"} → {finding.new_id || finding.row_id}
          </span>
          <h3>
            {finding.new_id || finding.row_id} <ChangeTypeChip type={finding.change_type} />
          </h3>
        </div>
        <div className="rd-review-detail__badges">
          <Badge kind="DRAFT" />
          {finding.is_sample && <Badge kind="SAMPLE" />}
          <StatusChip status={finding.impact_status} />
          <span className="rd-review-confidence">
            Confidence {Math.round(finding.confidence * 100)}%
          </span>
          <span className={`rd-review-state rd-review-state--${finding.review_state}`}>
            {reviewStateLabel(finding.review_state)}
          </span>
        </div>
      </header>

      {readiness.needsReview && (
        <Banner tone="warning" title="Needs human review">
          {readiness.reason ||
            "A required source quote failed verification, so this draft is not marked ready."}
        </Banner>
      )}

      <div className="rd-review-columns">
        <section className="rd-review-pane" aria-label="Regulation source">
          <span className="rd-kicker">Regulation source</span>
          <h4>
            {finding.old_id ? `${finding.old_id} → ` : ""}
            {finding.new_id || finding.row_id}
          </h4>
          <QuoteBlock
            quote={finding.regulation_quote}
            documentName="NIST CSF 1.1 → 2.0 crosswalk"
            sectionId={finding.new_id}
            verified={Boolean(finding.regulation_quote.trim())}
          />

          <span className="rd-kicker rd-review-pane__subhead">Client policy evidence</span>
          {finding.policy_quote.trim() ? (
            <QuoteBlock
              quote={finding.policy_quote}
              documentName={finding.policy_label || "Client policy"}
              page={finding.policy_quote_page || undefined}
              verified
            />
          ) : requiresPolicyQuote ? (
            <QuoteBlock
              quote={null}
              documentName={finding.policy_label || "Client policy"}
              verified={false}
            />
          ) : (
            <p className="muted rd-review-gap-note">
              No matching policy passage was found. That is the gap this finding records.
            </p>
          )}

          {finding.verification_note && (
            <p className="rd-review-verification">
              <b>Verification:</b> {finding.verification_note}
            </p>
          )}
        </section>

        <section
          className={`rd-review-pane rd-review-draft ${
            readiness.needsReview ? "rd-review-draft--notready" : "rd-review-draft--ready"
          }`}
          aria-label="Draft policy update and remediation"
        >
          <span className="rd-kicker">Draft · human decision required</span>
          <h4>Policy amendment and technical task</h4>
          <p className="rd-review-rationale" dir="auto">
            {finding.rationale}
          </p>

          <div className="rd-review-draft-block">
            <span className="rd-kicker">
              Draft policy update <Badge kind="DRAFT" />
            </span>
            <p dir="auto">{finding.draft_policy_update || "No policy update was drafted."}</p>
          </div>

          <div className="rd-review-draft-block">
            <span className="rd-kicker">
              Remediation task <Badge kind="DRAFT" />
            </span>
            <p dir="auto">{finding.remediation_task || "No remediation task was drafted."}</p>
          </div>

          {finding.bangla_summary && (
            <div className="rd-review-draft-block">
              <span className="rd-kicker">Bangla summary · DRAFT</span>
              <p lang="bn" dir="auto">
                {finding.bangla_summary}
              </p>
            </div>
          )}

          <p className="rd-review-policy-label">
            Policy source: <b>{finding.policy_label || "Not reported"}</b>
            {finding.is_sample ? " (SAMPLE synthetic data)" : ""}
          </p>

          {finding.revision_history && finding.revision_history.length > 0 && (
            <details className="rd-revision-list">
              <summary>Revision history ({finding.revision_history.length})</summary>
              {finding.revision_history.map((revision, index) => (
                <div key={`${revision.version}-${index}`} className="rd-revision-entry">
                  <b>
                    v{revision.version} · {revision.action}
                  </b>{" "}
                  · {formatTimestamp(revision.timestamp)} — {revision.comment || "Updated"}
                </div>
              ))}
            </details>
          )}
        </section>
      </div>

      <div className="rd-review-sticky">
        <div className="rd-review-sticky__hint">
          <span>
            <b>J</b>/<b>K</b> move · <b>A</b> approve · <b>E</b> edit · <b>R</b> reject
          </span>
          <Button size="sm" variant="ghost" onClick={onHelp}>
            Keyboard help
          </Button>
        </div>
        <div className="rd-review-sticky__actions">
          <Button
            variant="primary"
            disabled={!canReview || busy}
            loading={busy}
            onClick={onApprove}
          >
            Approve
          </Button>
          <Button variant="secondary" disabled={!canReview || busy} onClick={onEdit}>
            Edit
          </Button>
          <Button variant="danger" disabled={!canReview || busy} onClick={onReject}>
            Reject
          </Button>
        </div>
        {!canReview && (
          <p className="rd-review-no-permission">
            Your role cannot save review decisions. Ask a reviewer with{" "}
            <code className="mono">ai.review</code> to decide this finding.
          </p>
        )}
      </div>
    </article>
  );
}
