import { describe, expect, it } from "vitest";
import {
  buildApprovedCsv,
  buildApprovedMarkdown,
  countApproved,
  describeDecision,
  escapeCsv,
  filterFindings,
  findingReadiness,
  hasUnverifiedSummaryItems,
  sortForReview,
  statusLabel,
  summaryWithheld,
} from "./helpers";
import type { DecisionResult, FindingRecord } from "./types";

function finding(overrides: Partial<FindingRecord> = {}): FindingRecord {
  return {
    id: "finding-1",
    row_id: "GV.OC-01",
    old_id: "GV.OC-1",
    new_id: "GV.OC-01",
    change_type: "changed",
    impact_status: "evidence_found",
    confidence: 0.91,
    rationale: "Maps the change to the access control policy.",
    regulation_quote: "Governance context is understood.",
    policy_quote: "Access is reviewed each quarter.",
    policy_quote_page: 3,
    verification_note: "Both quotes verified.",
    draft_policy_update: "Update the access review policy.",
    remediation_task: "Review access control evidence.",
    bangla_summary: "Sample summary",
    policy_label: "SAMPLE Client Access Policy",
    is_sample: true,
    review_state: "draft",
    reviewer_comment: "",
    reviewed_at: null,
    revision_count: 0,
    version: 1,
    ...overrides,
  };
}

const freshFilters = { review: "all", impact: "all", changeType: "all", sampleOnly: false, query: "" };

describe("status mapping", () => {
  it("maps every safe impact status and passes unknown values through", () => {
    expect(statusLabel("evidence_found")).toBe("Evidence found");
    expect(statusLabel("evidence_missing")).toBe("Evidence missing");
    expect(statusLabel("conflict")).toBe("Conflict");
    expect(statusLabel("needs_human_review")).toBe("Needs human review");
    expect(statusLabel("custom_status")).toBe("custom_status");
  });
});

describe("finding filters", () => {
  const approvedDraft = finding({ id: "a", review_state: "approved", impact_status: "evidence_found" });
  const edited = finding({ id: "b", review_state: "edited", impact_status: "evidence_found" });
  const rejected = finding({
    id: "c",
    review_state: "rejected",
    change_type: "removed",
    impact_status: "conflict",
    is_sample: false,
    policy_label: "Workspace policy",
  });

  it("returns every finding for the default filter", () => {
    expect(filterFindings([approvedDraft, edited, rejected], freshFilters)).toHaveLength(3);
  });

  it("treats approved and edited as the approved group", () => {
    const result = filterFindings([approvedDraft, edited, rejected], {
      ...freshFilters,
      review: "approved",
    });
    expect(result.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("filters by review state and impact status", () => {
    expect(
      filterFindings([approvedDraft, edited, rejected], { ...freshFilters, review: "rejected" }).map(
        (item) => item.id
      )
    ).toEqual(["c"]);
    expect(
      filterFindings([approvedDraft, edited, rejected], {
        ...freshFilters,
        impact: "conflict",
      }).map((item) => item.id)
    ).toEqual(["c"]);
  });

  it("filters SAMPLE-only findings", () => {
    expect(
      filterFindings([approvedDraft, edited, rejected], { ...freshFilters, sampleOnly: true }).map(
        (item) => item.id
      )
    ).toEqual(["a", "b"]);
  });

  it("filters by change type for a clickable matrix cell", () => {
    expect(
      filterFindings([approvedDraft, edited, rejected], {
        ...freshFilters,
        changeType: "conflict",
      })
    ).toHaveLength(0);
    expect(
      filterFindings([approvedDraft, edited, rejected], {
        ...freshFilters,
        changeType: "changed",
      }).map((item) => item.id)
    ).toEqual(["a", "b"]);
  });

  it("searches section ids, rationale, and policy labels regardless of case", () => {
    expect(
      filterFindings([approvedDraft, edited, rejected], {
        ...freshFilters,
        query: "WORKSPACE POLICY",
      }).map((item) => item.id)
    ).toEqual(["c"]);
    expect(
      filterFindings([approvedDraft, edited, rejected], { ...freshFilters, query: "gv.oc-01" })
    ).toHaveLength(3);
  });
});

describe("review readiness and ordering", () => {
  it("marks a finding without a required policy quote as needs review", () => {
    const readiness = findingReadiness(
      finding({ impact_status: "conflict", policy_quote: "", verification_note: "" })
    );
    expect(readiness.needsReview).toBe(true);
    expect(readiness.reason).toContain("policy quote");
  });

  it("treats an evidence_missing row with only a regulation quote as ready", () => {
    const readiness = findingReadiness(
      finding({ impact_status: "evidence_missing", policy_quote: "" })
    );
    expect(readiness.needsReview).toBe(false);
  });

  it("carries the verification note as the reason for a human-review row", () => {
    const readiness = findingReadiness(
      finding({
        impact_status: "needs_human_review",
        verification_note: "Model confidence is below the review threshold.",
      })
    );
    expect(readiness).toEqual({
      needsReview: true,
      reason: "Model confidence is below the review threshold.",
    });
  });

  it("sorts lowest confidence first and breaks ties by section ID", () => {
    const rows = sortForReview([
      finding({ id: "high", confidence: 0.9, new_id: "GV.OC-03" }),
      finding({ id: "low", confidence: 0.2, new_id: "GV.OC-02" }),
      finding({ id: "tie-b", confidence: 0.5, new_id: "GV.OC-05" }),
      finding({ id: "tie-a", confidence: 0.5, new_id: "GV.OC-04" }),
    ]);
    expect(rows.map((row) => row.id)).toEqual(["low", "tie-a", "tie-b", "high"]);
  });
});

describe("export builders", () => {
  it("counts approved and edited findings", () => {
    expect(countApproved([finding({ review_state: "approved" }), finding({ review_state: "edited" }), finding()])).toBe(2);
  });

  it("builds Markdown for approved findings only", () => {
    const markdown = buildApprovedMarkdown([
      finding({ id: "approved", review_state: "approved" }),
      finding({ id: "draft", review_state: "draft", new_id: "DRAFT-01" }),
    ]);
    expect(markdown).toContain("## 1. GV.OC-01 (Evidence found)");
    expect(markdown).toContain("- **Task:** Review access control evidence.");
    expect(markdown).toContain("- **Policy Draft:** Update the access review policy.");
    expect(markdown).toContain("- **Review State:** approved");
    expect(markdown).not.toContain("DRAFT-01");
  });

  it("escapes CSV values with commas, quotes, and newlines", () => {
    expect(escapeCsv("plain")).toBe("plain");
    expect(escapeCsv('a,b"c\nd')).toBe('"a,b""c\nd"');
  });

  it("builds CSV with a header and only approved rows", () => {
    const csv = buildApprovedCsv([
      finding({ id: "approved", review_state: "edited", draft_policy_update: 'Update, "access" policy' }),
      finding({ id: "draft", review_state: "draft", new_id: "DRAFT-01" }),
    ]);
    const lines = csv.split("\r\n");
    expect(lines[0]).toContain("Section ID,Change type,Impact status,Confidence");
    expect(csv).toContain('"Update, ""access"" policy"');
    expect(csv).not.toContain("DRAFT-01");
    expect(lines).toHaveLength(2);
  });
});

describe("decision outcome text", () => {
  const baseResult: DecisionResult = {
    finding: finding({ version: 2 }),
    redrafted: false,
    redraft_skip_reason: null,
  };

  it("reports approve and edit saves", () => {
    expect(describeDecision("approve", baseResult)).toContain("Approved");
    expect(describeDecision("edit", baseResult)).toContain("Edited draft");
  });

  it("reports successful redrafts after rejection", () => {
    expect(describeDecision("reject", { ...baseResult, redrafted: true })).toContain(
      "Rejected and re-drafted"
    );
  });

  it("reports budget_exhausted and other skip reasons", () => {
    expect(
      describeDecision("reject", { ...baseResult, redraft_skip_reason: "budget_exhausted" })
    ).toContain("AI budget is exhausted");
    expect(
      describeDecision("reject", { ...baseResult, redraft_skip_reason: "provider_error" })
    ).toContain("not re-generated");
  });
});

describe("document summary evidence", () => {
  it("detects when a summary was withheld or has unverified evidence", () => {
    expect(
      summaryWithheld({
        summary: null,
        bangla_summary: null,
        summary_evidence: { citation_ids: [], needs_human_review: true, unverified_pages: [2] },
        key_actions: [],
        citations: [],
        needs_human_review: true,
      })
    ).toBe(true);

    expect(
      hasUnverifiedSummaryItems({
        summary: "ok",
        bangla_summary: "ok",
        summary_evidence: { citation_ids: ["C1"], needs_human_review: false, unverified_pages: [] },
        key_actions: [
          { action: "A", owner_suggestion: "Owner", citation_ids: ["C2"], needs_human_review: true, unverified_pages: [3] },
        ],
        citations: [{ id: "C1", page: 1, quote: "q", supports: "s" }],
        needs_human_review: true,
      })
    ).toBe(true);
  });
});
