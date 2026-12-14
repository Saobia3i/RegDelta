import { useMemo, useState } from "react";
import { Banner, Button, EmptyState, FilterBar } from "../../../components";
import {
  CHANGE_TYPE_ORDER,
  EMPTY_CHANGE_FILTERS,
  buildComparisonCsv,
  changeKey,
  changeLabel,
  filterChanges,
  type ChangeFilters,
} from "../compareHelpers";
import type { DetectedChange, FrameworkComparison } from "../types";
import { ChangeDetailDrawer } from "./ChangeDetailDrawer";
import {
  COMPARISON_PAGE_SIZE,
  ComparisonChangesTable,
} from "./ComparisonChangesTable";

export function ComparisonResults({ comparison }: { comparison: FrameworkComparison }) {
  const [filters, setFilters] = useState<ChangeFilters>(EMPTY_CHANGE_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterChanges(comparison.changes, filters),
    [comparison.changes, filters]
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / COMPARISON_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (currentPage - 1) * COMPARISON_PAGE_SIZE,
    currentPage * COMPARISON_PAGE_SIZE
  );
  const activeChange = selectedIndex === null ? null : filtered[selectedIndex] ?? null;

  const typeOptions = useMemo(() => {
    const present = Object.keys(comparison.counts);
    const required: readonly string[] = CHANGE_TYPE_ORDER;
    const ordered = required.filter((type) => present.includes(type));
    const extra = present.filter((type) => !required.includes(type)).sort();
    return [...ordered, ...extra];
  }, [comparison.counts]);

  function patchFilters(patch: Partial<ChangeFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
    setSelectedIndex(null);
    setExportNotice(null);
  }

  function openChange(index: number) {
    setSelectedIndex(index);
    setPage(Math.floor(index / COMPARISON_PAGE_SIZE) + 1);
  }

  function selectChange(change: DetectedChange) {
    const index = filtered.findIndex((item) => changeKey(item) === changeKey(change));
    if (index >= 0) openChange(index);
  }

  function exportCsv() {
    const csv = buildComparisonCsv(filtered);
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "regdelta-framework-changes.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setExportNotice(
      `Exported ${filtered.length} change${filtered.length === 1 ? "" : "s"} to regdelta-framework-changes.csv.`
    );
  }

  if (!comparison.changes.length) {
    return (
      <EmptyState message="The comparison completed but returned no change rows. Try another document." />
    );
  }

  return (
    <section className="rd-compare-results" aria-label="Detected framework changes">
      <div className="rd-compare-results__head">
        <div>
          <span className="rd-kicker">Code comparison · derived from this upload</span>
          <h3>Framework change detection</h3>
        </div>
        <Button size="sm" variant="secondary" disabled={!filtered.length} onClick={exportCsv}>
          Export CSV ({filtered.length})
        </Button>
      </div>

      {exportNotice && (
        <Banner tone="info" title="Export">
          {exportNotice}
        </Banner>
      )}

      <div className="rd-code-counts" role="group" aria-label="Filter by change type">
        {CHANGE_TYPE_ORDER.map((type) => {
          const count = comparison.counts[type] || 0;
          const active = filters.type === type;
          return (
            <button
              key={type}
              type="button"
              className="rd-count-chip"
              data-active={active || undefined}
              aria-pressed={active}
              disabled={count === 0}
              onClick={() => patchFilters({ type: active ? "all" : type })}
            >
              <b>{count}</b> {changeLabel(type)}
            </button>
          );
        })}
      </div>

      <FilterBar
        ariaLabel="Filter comparison changes"
        summary={`${filtered.length} of ${comparison.changes.length} changes`}
      >
        <input
          className="rd-input"
          type="search"
          value={filters.query}
          placeholder="Search IDs, text, or reason"
          aria-label="Search changes"
          onChange={(event) => patchFilters({ query: event.target.value })}
        />
        <select
          className="rd-select"
          value={filters.type}
          aria-label="Filter by change type"
          onChange={(event) => patchFilters({ type: event.target.value })}
        >
          <option value="all">All change types</option>
          {typeOptions.map((type) => (
            <option key={type} value={type}>
              {changeLabel(type)}
            </option>
          ))}
        </select>
        <select
          className="rd-select"
          value={filters.source}
          aria-label="Filter by classification source"
          onChange={(event) => patchFilters({ source: event.target.value })}
        >
          <option value="all">Code and AI model</option>
          <option value="code">Code only</option>
          <option value="model">AI model only</option>
        </select>
        <label className="rd-checkbox">
          <input
            type="checkbox"
            checked={filters.unclearOnly}
            onChange={(event) => patchFilters({ unclearOnly: event.target.checked })}
          />
          Unclear only
        </label>
      </FilterBar>

      {filtered.length ? (
        <ComparisonChangesTable
          rows={pageRows}
          page={currentPage}
          total={filtered.length}
          selectedKey={activeChange ? changeKey(activeChange) : null}
          onPageChange={(next) => {
            setPage(next);
            setSelectedIndex(null);
          }}
          onSelect={selectChange}
        />
      ) : (
        <EmptyState
          message="No changes match these filters."
          actionLabel="Clear filters"
          onAction={() => patchFilters(EMPTY_CHANGE_FILTERS)}
        />
      )}

      {activeChange && selectedIndex !== null && (
        <ChangeDetailDrawer
          change={activeChange}
          index={selectedIndex}
          total={filtered.length}
          onPrevious={() => openChange(Math.max(0, selectedIndex - 1))}
          onNext={() => openChange(Math.min(filtered.length - 1, selectedIndex + 1))}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </section>
  );
}
