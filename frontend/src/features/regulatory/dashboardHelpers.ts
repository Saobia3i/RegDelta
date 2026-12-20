import type { ComparisonMetrics, DetectedChange } from "./types";

export interface SimilarityBin {
  /** Lower bound inclusive, except last bin which is inclusive on both ends. */
  lower: number;
  /** Upper bound exclusive, except last bin. */
  upper: number;
  label: string;
  total: number;
  unclear: number;
}

export interface OutcomeSegments {
  goldRelationships: number;
  matched: number; // true positive
  missed: number; // false negative
  reportedNotInGold: number; // false positive
  predicted: number;
}

export interface ChangeTypeCount {
  type: string;
  label: string;
  total: number;
  reworded: number;
  actionable: number;
}

export interface ClassificationCount {
  source: "code" | "model";
  label: string;
  count: number;
}

const BIN_SIZE = 0.1;
const BIN_COUNT = 10;

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function binIndex(similarity: number): number {
  const v = clamp01(similarity);
  // 1.0 goes into the last bin (0.9-1.0)
  const idx = Math.floor(v / BIN_SIZE);
  return Math.min(idx, BIN_COUNT - 1);
}

export function isUnclearChange(
  change: Pick<DetectedChange, "change_type" | "unclear_for_review">,
): boolean {
  return change.unclear_for_review || change.change_type.toLowerCase() === "unclear";
}

export function binSimilarities(
  changes: Pick<DetectedChange, "similarity" | "change_type" | "unclear_for_review">[],
): SimilarityBin[] {
  const bins: SimilarityBin[] = Array.from({ length: BIN_COUNT }, (_, i) => {
    const lower = i * BIN_SIZE;
    const upper = i === BIN_COUNT - 1 ? 1 : (i + 1) * BIN_SIZE;
    const label = i === BIN_COUNT - 1 ? "0.9–1.0" : `${lower.toFixed(1)}–${upper.toFixed(1)}`;
    return { lower, upper, label, total: 0, unclear: 0 };
  });

  for (const change of changes) {
    const idx = binIndex(change.similarity);
    bins[idx].total += 1;
    if (isUnclearChange(change)) bins[idx].unclear += 1;
  }

  return bins;
}

export function outcomeSegments(
  metrics: Pick<
    ComparisonMetrics,
    "gold_relationships" | "true_positive" | "false_negative" | "false_positive" | "predicted_relationships"
  >,
): OutcomeSegments {
  return {
    goldRelationships: metrics.gold_relationships,
    matched: metrics.true_positive,
    missed: metrics.false_negative,
    reportedNotInGold: metrics.false_positive,
    predicted: metrics.predicted_relationships,
  };
}

/** Plain sentence from real counts. No invented numbers. */
export function comparisonOutcomeSentence(
  metrics: Pick<ComparisonMetrics, "gold_relationships" | "true_positive" | "false_negative">,
): string {
  const n = metrics.gold_relationships;
  const found = metrics.true_positive;
  const missed = metrics.false_negative;
  if (n === 0) {
    return "No gold relationships were available to score this comparison.";
  }
  return `${found} of ${n} NIST relationship${n === 1 ? "" : "s"} found, ${missed} missed.`;
}

export function changeTypeCounts(changes: Pick<DetectedChange, "change_type">[]): ChangeTypeCount[] {
  const byType = new Map<string, { total: number; reworded: number }>();
  for (const change of changes) {
    const raw = change.change_type.toLowerCase();
    const current = byType.get(raw) || { total: 0, reworded: 0 };
    current.total += 1;
    if (raw === "reworded") current.reworded += 1;
    byType.set(raw, current);
  }
  return [...byType.entries()]
    .map(([type, v]) => ({
      type,
      label: type.charAt(0).toUpperCase() + type.slice(1),
      total: v.total,
      reworded: v.reworded,
      actionable: v.total - v.reworded,
    }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
}

export function classificationCounts(
  changes: Pick<DetectedChange, "classification_source">[],
): ClassificationCount[] {
  let code = 0;
  let model = 0;
  for (const change of changes) {
    if (change.classification_source === "model") model += 1;
    else code += 1;
  }
  return [
    { source: "code", label: "Code", count: code },
    { source: "model", label: "AI model", count: model },
  ];
}

export function hasUnclearItems(
  changes: Pick<DetectedChange, "change_type" | "unclear_for_review">[],
): boolean {
  return changes.some(isUnclearChange);
}

export function unclearBinRange(
  changes: Pick<DetectedChange, "similarity" | "change_type" | "unclear_for_review">[],
): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;
  let found = false;
  for (const change of changes) {
    if (!isUnclearChange(change)) continue;
    found = true;
    const v = clamp01(change.similarity);
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!found) return null;
  return { min, max };
}

/** Format a ratio (0-1) as a percent string with one decimal. */
export function ratioPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}
