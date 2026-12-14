import { changeTypeLabel } from "../helpers";
import type { FindingFilters } from "../types";

interface FindingsToolbarProps {
  findingsCount: number;
  shownCount: number;
  approvedCount: number;
  filters: FindingFilters;
  changeTypes: string[];
  onChange: (patch: Partial<FindingFilters>) => void;
}

export function FindingsToolbar({
  findingsCount,
  shownCount,
  approvedCount,
  filters,
  changeTypes,
  onChange,
}: FindingsToolbarProps) {
  return (
    <div className="rd-filter-bar" aria-label="Filter regulatory findings">
      <select
        aria-label="Filter by review state"
        value={filters.review}
        onChange={(event) => onChange({ review: event.target.value })}
      >
        <option value="all">All states ({findingsCount})</option>
        <option value="draft">Draft</option>
        <option value="approved">Approved / Edited ({approvedCount})</option>
        <option value="rejected">Rejected</option>
      </select>
      <select
        aria-label="Filter by impact status"
        value={filters.impact}
        onChange={(event) => onChange({ impact: event.target.value })}
      >
        <option value="all">All impact statuses</option>
        <option value="conflict">Conflict</option>
        <option value="evidence_missing">Evidence missing</option>
        <option value="needs_human_review">Needs human review</option>
        <option value="evidence_found">Evidence found</option>
      </select>
      <select
        aria-label="Filter by change type"
        value={filters.changeType}
        onChange={(event) => onChange({ changeType: event.target.value })}
      >
        <option value="all">All change types</option>
        {changeTypes.map((type) => (
          <option key={type} value={type}>
            {changeTypeLabel(type)}
          </option>
        ))}
      </select>
      <input
        aria-label="Search findings"
        value={filters.query}
        onChange={(event) => onChange({ query: event.target.value })}
        placeholder="Search section ID or text…"
      />
      <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
        <input
          type="checkbox"
          checked={filters.sampleOnly}
          onChange={(event) => onChange({ sampleOnly: event.target.checked })}
        />
        SAMPLE only
      </label>
      <small style={{ marginLeft: "auto" }}>
        Showing {shownCount} of {findingsCount}
      </small>
    </div>
  );
}
