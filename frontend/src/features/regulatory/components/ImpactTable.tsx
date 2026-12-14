import { ChangeTypeChip, DataTable, StatusChip } from "../../../components";
import type { Column } from "../../../components";
import { reviewStateLabel } from "../helpers";
import type { FindingRecord } from "../types";

interface ImpactTableProps {
  findings: FindingRecord[];
  onSelect: (finding: FindingRecord) => void;
  onClearFilters?: () => void;
  selectedId: string | null;
}

export function ImpactTable({
  findings,
  onSelect,
  onClearFilters,
  selectedId,
}: ImpactTableProps) {
  const columns: Column<FindingRecord>[] = [
    {
      key: "new_id",
      header: "New ID",
      sortable: true,
      sortValue: (finding) => finding.new_id || finding.row_id,
      render: (finding) => <code className="mono">{finding.new_id || finding.row_id}</code>,
    },
    {
      key: "old_id",
      header: "Old ID",
      sortable: true,
      sortValue: (finding) => finding.old_id || "",
      render: (finding) => <code className="mono">{finding.old_id || "—"}</code>,
    },
    {
      key: "change_type",
      header: "Change type",
      sortable: true,
      sortValue: (finding) => finding.change_type,
      render: (finding) => <ChangeTypeChip type={finding.change_type} />,
    },
    {
      key: "impact_status",
      header: "Impact status",
      render: (finding) => <StatusChip status={finding.impact_status} />,
    },
    {
      key: "confidence",
      header: "Confidence",
      align: "right",
      sortable: true,
      sortValue: (finding) => finding.confidence,
      render: (finding) => (
        <span title={`${Math.round(finding.confidence * 100)}%`}>
          {finding.confidence.toFixed(2)}
        </span>
      ),
    },
    {
      key: "review_state",
      header: "Review state",
      render: (finding) => (
        <span className={`rd-review-state rd-review-state--${finding.review_state}`}>
          {reviewStateLabel(finding.review_state)}
        </span>
      ),
    },
    {
      key: "policy_label",
      header: "Policy label",
      render: (finding) => finding.policy_label || "—",
    },
  ];

  return (
    <DataTable
      rows={findings}
      columns={columns}
      rowKey={(finding) => finding.id}
      onRowClick={onSelect}
      selectedKey={selectedId}
      caption="Mapped regulatory findings"
      emptyMessage="No findings match the current filters."
      emptyActionLabel={onClearFilters ? "Clear filters" : undefined}
      onEmptyAction={onClearFilters}
    />
  );
}
