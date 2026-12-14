import { Button, Card } from "../../../components";
import {
  CHANGE_TYPE_ORDER,
  IMPACT_LABELS,
  IMPACT_ORDER,
  changeTypeLabel,
} from "../helpers";
import type { FindingFilters, FindingRecord, ImpactStatus } from "../types";

interface ImpactMatrixProps {
  findings: FindingRecord[];
  filters: FindingFilters;
  onFilter: (changeType: string, impact: ImpactStatus) => void;
  onClear: () => void;
}

function orderedTypes(findings: FindingRecord[]): string[] {
  const present = [...new Set(findings.map((finding) => finding.change_type.toLowerCase()))];
  return present.sort((a, b) => {
    const ai = CHANGE_TYPE_ORDER.indexOf(a);
    const bi = CHANGE_TYPE_ORDER.indexOf(b);
    if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    return a.localeCompare(b);
  });
}

export function ImpactMatrix({ findings, filters, onFilter, onClear }: ImpactMatrixProps) {
  const types = orderedTypes(findings);
  const count = (type: string, status: ImpactStatus) =>
    findings.filter(
      (finding) =>
        finding.change_type.toLowerCase() === type && finding.impact_status === status
    ).length;
  const filtered = filters.changeType !== "all" || filters.impact !== "all";

  return (
    <Card
      title="Change type × impact status"
      actions={
        filtered ? (
          <Button size="sm" variant="ghost" onClick={onClear}>
            Clear matrix filter
          </Button>
        ) : undefined
      }
    >
      <p className="muted rd-matrix-hint">
        Counts are persisted findings for this workspace. Select a count to filter the findings
        table and review list.
      </p>
      <div className="rd-table-wrap">
        <table className="rd-table rd-impact-matrix">
          <thead>
            <tr>
              <th scope="col">Change type</th>
              {IMPACT_ORDER.map((status) => (
                <th key={status} scope="col" className="rd-table--num">
                  {IMPACT_LABELS[status]}
                </th>
              ))}
              <th scope="col" className="rd-table--num">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {types.map((type) => {
              const rowTotal = IMPACT_ORDER.reduce(
                (sum, status) => sum + count(type, status),
                0
              );
              return (
                <tr key={type}>
                  <th scope="row">{changeTypeLabel(type)}</th>
                  {IMPACT_ORDER.map((status) => {
                    const value = count(type, status);
                    const active =
                      filters.changeType.toLowerCase() === type && filters.impact === status;
                    return (
                      <td key={status} className="rd-table--num">
                        <button
                          type="button"
                          className={`rd-matrix-cell ${active ? "rd-matrix-cell--active" : ""}`}
                          disabled={value === 0}
                          aria-pressed={active}
                          aria-label={`Filter ${changeTypeLabel(type)} rows with ${IMPACT_LABELS[status]}: ${value}`}
                          onClick={() => onFilter(type, status)}
                        >
                          {value}
                        </button>
                      </td>
                    );
                  })}
                  <td className="rd-table--num rd-matrix-total">{rowTotal}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              {IMPACT_ORDER.map((status) => (
                <td key={status} className="rd-table--num rd-matrix-total">
                  {findings.filter((finding) => finding.impact_status === status).length}
                </td>
              ))}
              <td className="rd-table--num rd-matrix-total">{findings.length}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  );
}
