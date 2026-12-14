import { escapeCsv } from "./helpers";
import type { DetectedChange } from "./types";

export const CHANGE_TYPE_ORDER = [
  "added",
  "removed",
  "changed",
  "reworded",
  "renumbered",
  "split",
  "merged",
  "unclear",
] as const;

const CHANGE_TYPE_LABELS: Record<string, string> = {
  added: "Added",
  removed: "Removed",
  changed: "Changed",
  reworded: "Reworded",
  renumbered: "Renumbered",
  split: "Split",
  merged: "Merged",
  unclear: "Unclear",
  unchanged: "Unchanged",
};

export function changeLabel(type: string): string {
  const key = type.toLowerCase();
  return CHANGE_TYPE_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1);
}

export interface ChangeFilters {
  query: string;
  type: string;
  source: string;
  unclearOnly: boolean;
}

export const EMPTY_CHANGE_FILTERS: ChangeFilters = {
  query: "",
  type: "all",
  source: "all",
  unclearOnly: false,
};

export function changeKey(change: DetectedChange): string {
  const oldIds = change.old_sections.map((section) => section.id).join("+") || "none";
  const newIds = change.new_sections.map((section) => section.id).join("+") || "none";
  return `${oldIds}>${newIds}|${change.change_type}|${change.similarity}`;
}

export function changeIds(change: DetectedChange): { oldIds: string; newIds: string } {
  return {
    oldIds: change.old_sections.map((section) => section.id).join(" + ") || "—",
    newIds: change.new_sections.map((section) => section.id).join(" + ") || "—",
  };
}

export function filterChanges(changes: DetectedChange[], filters: ChangeFilters): DetectedChange[] {
  const query = filters.query.trim().toLowerCase();
  return changes.filter((change) => {
    if (filters.type !== "all" && change.change_type.toLowerCase() !== filters.type) return false;
    if (filters.source !== "all" && change.classification_source !== filters.source) return false;
    if (
      filters.unclearOnly &&
      !(change.unclear_for_review || change.change_type.toLowerCase() === "unclear")
    ) {
      return false;
    }
    if (!query) return true;
    const haystack = [
      ...change.old_sections.map((section) => `${section.id} ${section.text}`),
      ...change.new_sections.map((section) => `${section.id} ${section.text}`),
      change.change_type,
      change.reason,
      ...change.word_diff.flatMap((diff) => [diff.old_text, diff.new_text]),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}

/** Prefix spreadsheet formula starters so exported cells stay literal text. */
export function guardCsvFormula(value: string): string {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

const COMPARISON_CSV_HEADERS = [
  "Old IDs",
  "New IDs",
  "Change type",
  "Similarity",
  "Classification source",
  "Reason",
  "Unclear for review",
  "Action",
];

export function buildComparisonCsv(changes: DetectedChange[]): string {
  const rows = changes.map((change) => {
    const { oldIds, newIds } = changeIds(change);
    return [
      oldIds,
      newIds,
      changeLabel(change.change_type),
      change.similarity.toFixed(4),
      change.classification_source === "model" ? "AI model" : "Code",
      change.reason,
      change.unclear_for_review || change.change_type === "unclear" ? "Yes" : "No",
      change.change_type.toLowerCase() === "reworded" ? "No action" : "Review",
    ];
  });
  return [COMPARISON_CSV_HEADERS, ...rows]
    .map((row) => row.map((cell) => escapeCsv(guardCsvFormula(String(cell)))).join(","))
    .join("\r\n");
}
