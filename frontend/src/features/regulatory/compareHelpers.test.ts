import { describe, expect, it } from "vitest";
import {
  buildComparisonCsv,
  changeKey,
  changeLabel,
  filterChanges,
  guardCsvFormula,
  EMPTY_CHANGE_FILTERS,
} from "./compareHelpers";
import type { DetectedChange } from "./types";

function change(overrides: Partial<DetectedChange> = {}): DetectedChange {
  return {
    old_sections: [{ id: "PR.AA-1", text: "Access is controlled." }],
    new_sections: [{ id: "PR.AA-01", text: "Access is controlled." }],
    change_type: "reworded",
    similarity: 0.94,
    reason: "Exact identifier; high text similarity with wording differences.",
    classification_source: "code",
    unclear_for_review: false,
    word_diff: [{ op: "replace", old_text: "controlled", new_text: "managed" }],
    ...overrides,
  };
}

describe("comparison change helpers", () => {
  it("labels every known type and passes unknown types through", () => {
    expect(changeLabel("added")).toBe("Added");
    expect(changeLabel("reworded")).toBe("Reworded");
    expect(changeLabel("unchanged")).toBe("Unchanged");
    expect(changeLabel("custom")).toBe("Custom");
  });

  it("builds a stable key from IDs, type, and similarity", () => {
    expect(changeKey(change())).toContain("PR.AA-1>PR.AA-01");
    expect(changeKey(change())).toContain("reworded");
  });

  it("filters by type, source, unclear flag, and non-ASCII text", () => {
    const bangla = change({
      old_sections: [{ id: "GV.OC-1", text: "নীতিমালা হালনাগাদ করুন।" }],
      new_sections: [],
      change_type: "unclear",
      classification_source: "model",
      unclear_for_review: true,
    });
    const added = change({
      old_sections: [],
      new_sections: [{ id: "GV.OC-02", text: "Added context." }],
      change_type: "added",
    });

    expect(filterChanges([bangla, added], { ...EMPTY_CHANGE_FILTERS, type: "unclear" })).toEqual([
      bangla,
    ]);
    expect(filterChanges([bangla, added], { ...EMPTY_CHANGE_FILTERS, source: "model" })).toEqual([
      bangla,
    ]);
    expect(
      filterChanges([bangla, added], { ...EMPTY_CHANGE_FILTERS, unclearOnly: true })
    ).toEqual([bangla]);
    expect(filterChanges([bangla, added], { ...EMPTY_CHANGE_FILTERS, query: "হালনাগাদ" })).toEqual([
      bangla,
    ]);
  });

  it("guards formula starters without changing ordinary text", () => {
    expect(guardCsvFormula("plain text")).toBe("plain text");
    expect(guardCsvFormula("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(guardCsvFormula("+1")).toBe("'+1");
    expect(guardCsvFormula("-1")).toBe("'-1");
    expect(guardCsvFormula("@cmd")).toBe("'@cmd");
  });

  it("exports filtered changes with guarded, escaped cells", () => {
    const csv = buildComparisonCsv([
      change({ reason: '=HYPERLINK("https://example.org","click")' }),
      change({
        old_sections: [],
        new_sections: [{ id: "PR.AA-02", text: "নতুন নিয়ন্ত্রণ।" }],
        change_type: "added",
        reason: "নতুন ধারা যোগ হয়েছে।",
      }),
    ]);
    const lines = csv.split("\r\n");

    expect(lines[0]).toBe(
      "Old IDs,New IDs,Change type,Similarity,Classification source,Reason,Unclear for review,Action"
    );
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain("নতুন ধারা যোগ হয়েছে।");
    expect(lines).toHaveLength(3);
  });

  it("marks reworded rows as no action", () => {
    const csv = buildComparisonCsv([change()]);
    expect(csv).toContain("Reworded");
    expect(csv).toContain("No action");
  });
});
