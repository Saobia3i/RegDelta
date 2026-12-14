import { Button, FilterBar } from "../../../components";
import type { FindingFilters } from "../types";

interface ReviewFiltersProps {
  filters: FindingFilters;
  total: number;
  shown: number;
  onChange: (patch: Partial<FindingFilters>) => void;
  onClear: () => void;
}

export function ReviewFilters({ filters, total, shown, onChange, onClear }: ReviewFiltersProps) {
  const filtered =
    filters.review !== "all" ||
    filters.impact !== "all" ||
    filters.sampleOnly ||
    filters.query.trim().length > 0;

  return (
    <FilterBar
      ariaLabel="Filter findings for review"
      summary={
        <span>
          Showing {shown} of {total} · lowest confidence first
          {filtered ? (
            <Button size="sm" variant="ghost" onClick={onClear}>
              Clear filters
            </Button>
          ) : null}
        </span>
      }
    >
      <select
        aria-label="Filter review queue by review state"
        value={filters.review}
        onChange={(event) => onChange({ review: event.target.value })}
      >
        <option value="all">All review states</option>
        <option value="draft">Draft</option>
        <option value="approved">Approved / Edited</option>
        <option value="rejected">Rejected</option>
      </select>
      <select
        aria-label="Filter review queue by impact status"
        value={filters.impact}
        onChange={(event) => onChange({ impact: event.target.value })}
      >
        <option value="all">All impact statuses</option>
        <option value="conflict">Conflict</option>
        <option value="evidence_missing">Evidence missing</option>
        <option value="needs_human_review">Needs human review</option>
        <option value="evidence_found">Evidence found</option>
      </select>
      <input
        aria-label="Search the review queue"
        value={filters.query}
        onChange={(event) => onChange({ query: event.target.value })}
        placeholder="Search section ID, rationale, policy…"
      />
      <label className="rd-check-label">
        <input
          type="checkbox"
          checked={filters.sampleOnly}
          onChange={(event) => onChange({ sampleOnly: event.target.checked })}
        />
        SAMPLE only
      </label>
    </FilterBar>
  );
}
