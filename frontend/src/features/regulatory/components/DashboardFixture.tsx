import { Card } from "../../../components";
import type { DetectedChange, FindingRecord, FrameworkComparison } from "../types";
import { ComparisonMetrics } from "./ComparisonMetrics";
import OverviewCharts from "./OverviewCharts";

function sec(id: string, n: number) {
  return { id, title: id, text: `Section ${id} text ${n}`, page: (n % 12) + 1, source: "upload" as const };
}
function ch(n: number, type: string, sim: number, unclear: boolean, source: "code" | "model" = "code"): DetectedChange {
  const oldId = type === "added" ? "" : `PR.OLD-${String(n).padStart(2, "0")}-VERY-LONG-IDENTIFIER-OVERFLOW`;
  const newId = type === "removed" ? "" : `PR.NEW-${String(n).padStart(2, "0")}-VERY-LONG-IDENTIFIER-OVERFLOW`;
  return {
    old_sections: type === "added" ? [] : [sec(oldId, n)],
    new_sections: type === "removed" ? [] : [sec(newId, n)],
    change_type: type,
    similarity: sim,
    reason: "Fixture comparison reason.",
    classification_source: source,
    unclear_for_review: unclear,
    word_diff: [],
  };
}

const changes: DetectedChange[] = [
  ch(1, "changed", 0.34, true), ch(2, "changed", 0.38, true, "model"), ch(3, "changed", 0.41, true),
  ch(4, "changed", 0.45, true), ch(5, "changed", 0.52, false), ch(6, "changed", 0.55, false, "model"),
  ch(7, "changed", 0.47, true), ch(8, "changed", 0.33, true), ch(9, "reworded", 0.79, false),
  ch(10, "reworded", 0.72, false), ch(11, "added", 0.0, false), ch(12, "added", 0.0, false),
  ch(13, "removed", 0.0, false), ch(14, "renumbered", 0.61, false), ch(15, "split", 0.66, false, "model"),
  ch(16, "merged", 0.58, false),
];
const types = ["changed", "reworded", "changed", "renumbered", "added", "changed", "removed", "changed", "reworded", "changed"] as const;
for (let i = 0; i < 89; i++) {
  const n = i + 17;
  const type = types[i % types.length];
  const sim = type === "added" || type === "removed" ? 0 : type === "reworded" ? 0.82 - (i % 5) * 0.02 : 0.25 + ((i % 7) * 0.07);
  changes.push(ch(n, type, Math.max(0, Math.min(1, Number(sim.toFixed(2)))), i < 11 && type !== "reworded" ? true : (i === 11 && type !== "reworded" ? true : false), i % 4 === 0 ? "model" : "code"));
}
changes.push(ch(200, "unclear", 0.49, true, "model"));
// ensure exactly 19 unclear
let unclearCount = changes.filter(c => c.unclear_for_review || c.change_type === "unclear").length;
for (const c of changes) { if (unclearCount > 19 && c.unclear_for_review && c.change_type !== "unclear") { c.unclear_for_review = false; unclearCount--; } }
for (const c of changes) { if (unclearCount < 19 && !c.unclear_for_review && c.change_type !== "reworded") { c.unclear_for_review = true; unclearCount++; } }

const comparisonFixture: FrameworkComparison = {
  algorithm: "fixture-hungarian-token-set",
  reference: "NIST OLIR (fixture)",
  metrics: {
    old_sections: 106,
    new_sections: 106,
    gold_relationships: 155,
    predicted_relationships: 41,
    true_positive: 31,
    false_positive: 10,
    false_negative: 124,
    precision: 0.31,
    recall: 0.2,
    unclear_count: 19,
  },
  counts: { added: 12, removed: 7, changed: 58, reworded: 18, renumbered: 6, split: 2, merged: 3, unclear: 19 },
  changes,
  model_review: null,
  input: { file_name: "sample-nist-csf-2.0.pdf", document_type: "application/pdf", sha256: "fixture-sha256-sample-not-real", page_count: 12, parsed_sections: 106 },
  old_version_source: { file: "nist-csf-1.1.json", url: "https://example.invalid/nist-csf-1.1.json", version: "1.1", sha256: "fixture-old-sha256" },
};

function f(id: string, changeType: string, impact: FindingRecord["impact_status"], review: FindingRecord["review_state"]): FindingRecord {
  return { id, row_id: "row-" + id, old_id: "OLD-" + id, new_id: "NEW-" + id, change_type: changeType, impact_status: impact, confidence: 0.7, rationale: "Fixture rationale.", regulation_quote: "Fixture regulation quote.", policy_quote: "Fixture policy quote.", policy_quote_page: 1, verification_note: "Verified in fixture.", draft_policy_update: "Fixture draft update.", remediation_task: "Fixture remediation task.", bangla_summary: "ফিক্সচার সারাংশ", policy_label: "Sample Policy", is_sample: true, review_state: review, reviewer_comment: "", reviewed_at: null, revision_count: 0, version: 1 };
}

const findingsFixture: FindingRecord[] = [
  f("f1", "changed", "evidence_found", "approved"), f("f2", "changed", "evidence_missing", "draft"),
  f("f3", "added", "conflict", "edited"), f("f4", "removed", "needs_human_review", "rejected"),
  f("f5", "reworded", "evidence_found", "draft"), f("f6", "renumbered", "evidence_missing", "approved"),
  f("f7", "split", "conflict", "draft"), f("f8", "merged", "needs_human_review", "edited"),
  f("f9", "unclear", "needs_human_review", "draft"), f("f10", "changed", "evidence_found", "rejected"),
  f("f11", "added", "evidence_missing", "draft"), f("f12", "removed", "conflict", "approved"),
  f("f13", "changed", "evidence_found", "edited"), f("f14", "reworded", "needs_human_review", "draft"),
  f("f15", "renumbered", "evidence_missing", "rejected"), f("f16", "split", "evidence_found", "approved"),
  f("f17", "merged", "conflict", "edited"), f("f18", "unclear", "needs_human_review", "draft"),
  f("f19", "changed", "evidence_missing", "approved"), f("f20", "added", "evidence_found", "draft"),
];

export default function DashboardFixture() {
  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <Card title="Sample fixture, not real data">
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          Dev-only layout fixture for the Overview and Compare dashboards. Uses realistic sample values (not a real run) to check layout at 1440/1024/640/390 px in both themes.
        </p>
      </Card>
      <Card title="Compare tab (fixture)">
        <ComparisonMetrics comparison={comparisonFixture} />
      </Card>
      <OverviewCharts
        comparison={comparisonFixture}
        findings={findingsFixture}
        analysisQuality={{ verified_quotes: 7, total_quotes: 9, quote_verify_rate: 7 / 9 }}
        onNavigate={() => {}}
      />
    </div>
  );
}
