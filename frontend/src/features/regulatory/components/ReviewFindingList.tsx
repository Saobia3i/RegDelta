import { ChangeTypeChip, EmptyState, StatusChip } from "../../../components";
import { findingReadiness, reviewStateLabel } from "../helpers";
import type { FindingRecord } from "../types";

interface ReviewFindingListProps {
  findings: FindingRecord[];
  activeId: string | null;
  onSelect: (finding: FindingRecord) => void;
  onClearFilters: () => void;
}

export function ReviewFindingList({
  findings,
  activeId,
  onSelect,
  onClearFilters,
}: ReviewFindingListProps) {
  if (!findings.length) {
    return (
      <EmptyState
        message="No findings match the current review filters."
        actionLabel="Clear filters"
        onAction={onClearFilters}
      />
    );
  }

  return (
    <ul className="rd-review-list" aria-label="Findings awaiting review">
      {findings.map((finding) => {
        const active = finding.id === activeId;
        const readiness = findingReadiness(finding);
        return (
          <li key={finding.id}>
            <button
              type="button"
              className={`rd-review-list__item ${active ? "rd-review-list__item--active" : ""}`}
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(finding)}
            >
              <span className="rd-review-list__top">
                <span className="mono">{finding.new_id || finding.row_id}</span>
                <span className="rd-review-list__confidence">
                  {Math.round(finding.confidence * 100)}%
                </span>
              </span>
              <span className="rd-review-list__meta">
                <span className="mono">{finding.old_id || "—"}</span>
                <ChangeTypeChip type={finding.change_type} />
              </span>
              <StatusChip status={finding.impact_status} />
              <span className="rd-review-list__footer">
                <span className={`rd-review-state rd-review-state--${finding.review_state}`}>
                  {reviewStateLabel(finding.review_state)}
                </span>
                {finding.is_sample && <span className="rd-sample-pill">SAMPLE</span>}
                {readiness.needsReview && (
                  <span className="rd-review-flag">Needs human review</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
