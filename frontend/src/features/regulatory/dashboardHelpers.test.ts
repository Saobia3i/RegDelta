import { describe, expect, it } from "vitest";
import {
  binSimilarities,
  changeTypeCounts,
  classificationCounts,
  comparisonOutcomeSentence,
  outcomeSegments,
  unclearBinRange,
} from "./dashboardHelpers";

describe("binSimilarities", () => {
  it("bins similarities into 0.1 ranges and counts unclear flags", () => {
    const bins = binSimilarities([
      { similarity: 0, change_type: "changed", unclear_for_review: false },
      { similarity: 0.09, change_type: "changed", unclear_for_review: false },
      { similarity: 0.1, change_type: "changed", unclear_for_review: true },
      { similarity: 0.35, change_type: "unclear", unclear_for_review: false },
      { similarity: 0.99, change_type: "reworded", unclear_for_review: false },
      { similarity: 1, change_type: "reworded", unclear_for_review: false },
    ]);

    expect(bins).toHaveLength(10);
    expect(bins[0]).toMatchObject({ label: "0.0–0.1", total: 2, unclear: 0 });
    expect(bins[1]).toMatchObject({ label: "0.1–0.2", total: 1, unclear: 1 });
    expect(bins[3]).toMatchObject({ label: "0.3–0.4", total: 1, unclear: 1 });
    expect(bins[9]).toMatchObject({ label: "0.9–1.0", total: 2, unclear: 0 });
    expect(bins.reduce((sum, bin) => sum + bin.total, 0)).toBe(6);
  });

  it("returns empty bins for no changes", () => {
    const bins = binSimilarities([]);
    expect(bins).toHaveLength(10);
    expect(bins.every((bin) => bin.total === 0 && bin.unclear === 0)).toBe(true);
  });

  it("clamps out-of-range values into first/last bins", () => {
    const bins = binSimilarities([
      { similarity: -0.2, change_type: "changed", unclear_for_review: false },
      { similarity: 1.4, change_type: "changed", unclear_for_review: false },
    ]);
    expect(bins[0].total).toBe(1);
    expect(bins[9].total).toBe(1);
  });
});

describe("outcomeSegments", () => {
  it("maps gold-set outcome counts without inventing values", () => {
    expect(
      outcomeSegments({
        gold_relationships: 155,
        true_positive: 31,
        false_negative: 124,
        false_positive: 10,
        predicted_relationships: 41,
      }),
    ).toEqual({
      goldRelationships: 155,
      matched: 31,
      missed: 124,
      reportedNotInGold: 10,
      predicted: 41,
    });
  });
});

describe("comparisonOutcomeSentence", () => {
  it("generates the plain outcome sentence from real counts", () => {
    expect(
      comparisonOutcomeSentence({ gold_relationships: 155, true_positive: 31, false_negative: 124 }),
    ).toBe("31 of 155 NIST relationships found, 124 missed.");
  });

  it("handles zero gold relationships without inventing a ratio", () => {
    expect(
      comparisonOutcomeSentence({ gold_relationships: 0, true_positive: 0, false_negative: 0 }),
    ).toBe("No gold relationships were available to score this comparison.");
  });

  it("handles singular relationship", () => {
    expect(
      comparisonOutcomeSentence({ gold_relationships: 1, true_positive: 1, false_negative: 0 }),
    ).toBe("1 of 1 NIST relationship found, 0 missed.");
  });
});

describe("changeTypeCounts", () => {
  it("sorts by total and tracks reworded separately", () => {
    const counts = changeTypeCounts([
      { change_type: "reworded" },
      { change_type: "changed" },
      { change_type: "reworded" },
      { change_type: "added" },
      { change_type: "changed" },
      { change_type: "changed" },
    ]);
    expect(counts[0]).toMatchObject({ type: "changed", total: 3, reworded: 0, actionable: 3 });
    expect(counts[1]).toMatchObject({ type: "reworded", total: 2, reworded: 2, actionable: 0 });
    expect(counts[2]).toMatchObject({ type: "added", total: 1, reworded: 0, actionable: 1 });
  });
});

describe("classificationCounts", () => {
  it("counts code and AI model sources", () => {
    expect(
      classificationCounts([
        { classification_source: "code" },
        { classification_source: "model" },
        { classification_source: "code" },
      ]),
    ).toEqual([
      { source: "code", label: "Code", count: 2 },
      { source: "model", label: "AI model", count: 1 },
    ]);
  });
});

describe("unclearBinRange", () => {
  it("returns min/max similarity for unclear-flagged changes", () => {
    expect(
      unclearBinRange([
        { similarity: 0.1, change_type: "changed", unclear_for_review: false },
        { similarity: 0.45, change_type: "changed", unclear_for_review: true },
        { similarity: 0.62, change_type: "unclear", unclear_for_review: false },
      ]),
    ).toEqual({ min: 0.45, max: 0.62 });
  });

  it("returns null when no unclear items exist", () => {
    expect(
      unclearBinRange([{ similarity: 0.2, change_type: "changed", unclear_for_review: false }]),
    ).toBeNull();
  });
});
