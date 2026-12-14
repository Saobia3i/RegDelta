import {
  ActorTag,
  ChangeTypeChip,
  DataTable,
  Pagination,
  type Column,
} from "../../../components";
import { changeIds, changeKey, changeLabel } from "../compareHelpers";
import type { DetectedChange } from "../types";

export const COMPARISON_PAGE_SIZE = 50;

function Similarity({ value }: { value: number }) {
  const percent = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <span className="rd-similarity">
      <b>{(value * 100).toFixed(1)}%</b>
      <span className="rd-similarity__bar" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </span>
    </span>
  );
}

const COLUMNS: Column<DetectedChange>[] = [
  {
    key: "old",
    header: "Old IDs",
    render: (change) => <span className="mono">{changeIds(change).oldIds}</span>,
  },
  {
    key: "new",
    header: "New IDs",
    render: (change) => <span className="mono">{changeIds(change).newIds}</span>,
  },
  {
    key: "type",
    header: "Change type",
    render: (change) => (
      <div className="rd-change-type-cell">
        <ChangeTypeChip type={changeLabel(change.change_type)} />
        {change.change_type.toLowerCase() === "reworded" && (
          <small className="muted">No action</small>
        )}
      </div>
    ),
  },
  {
    key: "similarity",
    header: "Similarity",
    render: (change) => <Similarity value={change.similarity} />,
  },
  {
    key: "source",
    header: "Classified by",
    render: (change) => (
      <ActorTag actor={change.classification_source === "model" ? "ai" : "code"} />
    ),
  },
  {
    key: "reason",
    header: "Reason",
    render: (change) => <span dir="auto">{change.reason}</span>,
  },
  {
    key: "unclear",
    header: "Unclear",
    render: (change) =>
      change.unclear_for_review || change.change_type.toLowerCase() === "unclear" ? (
        <span className="rd-status-chip rd-status-chip--review">Unclear</span>
      ) : (
        <span className="muted">No</span>
      ),
  },
];

interface ComparisonChangesTableProps {
  rows: DetectedChange[];
  page: number;
  total: number;
  selectedKey: string | null;
  onPageChange: (page: number) => void;
  onSelect: (change: DetectedChange) => void;
}

export function ComparisonChangesTable({
  rows,
  page,
  total,
  selectedKey,
  onPageChange,
  onSelect,
}: ComparisonChangesTableProps) {
  return (
    <>
      <DataTable
        rows={rows}
        columns={COLUMNS}
        rowKey={(change) => changeKey(change)}
        selectedKey={selectedKey}
        onRowClick={onSelect}
        caption="Framework changes. Select a row to inspect old and new section text."
      />
      <Pagination
        page={page}
        pageSize={COMPARISON_PAGE_SIZE}
        total={total}
        onPageChange={onPageChange}
      />
    </>
  );
}
