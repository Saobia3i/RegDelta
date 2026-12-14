import type {
  DecisionKind,
  DecisionResult,
  DocumentResult,
  FindingFilters,
  FindingRecord,
  FrameworkComparison,
  ImpactStatus,
  ReviewState,
  WatchSourceType,
} from "./types";

export const IMPACT_LABELS: Record<ImpactStatus, string> = {
  evidence_found: "Evidence found",
  evidence_missing: "Evidence missing",
  conflict: "Conflict",
  needs_human_review: "Needs human review",
};

export const IMPACT_ORDER: ImpactStatus[] = [
  "evidence_found",
  "evidence_missing",
  "conflict",
  "needs_human_review",
];

export const REVIEW_ORDER: ReviewState[] = ["draft", "approved", "edited", "rejected"];

export const REVIEW_LABELS: Record<ReviewState, string> = {
  draft: "Awaiting review",
  approved: "Approved",
  edited: "Edited",
  rejected: "Rejected",
};

export const CHANGE_TYPE_ORDER = [
  "added",
  "changed",
  "removed",
  "split",
  "merged",
  "renumbered",
  "reworded",
  "unclear",
];

export function changeTypeLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function reviewStateLabel(value: string): string {
  return REVIEW_LABELS[value as ReviewState] || value;
}

export function statusLabel(status: string): string {
  return IMPACT_LABELS[status as ImpactStatus] || status;
}

export function isApproved(finding: FindingRecord): boolean {
  return finding.review_state === "approved" || finding.review_state === "edited";
}

export function countApproved(findings: FindingRecord[]): number {
  return findings.filter(isApproved).length;
}

export function countBy<T>(items: T[], key: (item: T) => string): Record<string, number> {
  return items.reduce<Record<string, number>>((counts, item) => {
    const value = key(item);
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}

export function formatTimestamp(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export interface WatchSourceDraft {
  name: string;
  sourceType: WatchSourceType;
  sourceUri: string;
}

function isBlockedIpLiteral(host: string): boolean {
  const parts = host.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

/**
 * Client-side mirror of the backend watch-source rules. Hostname resolution is
 * still performed by the server, which rejects any resolved private address.
 */
export function validateWatchSourceInput(input: WatchSourceDraft): string | null {
  const name = input.name.trim();
  if (name.length < 2 || name.length > 200) {
    return "Source name must be between 2 and 200 characters.";
  }
  if (!["bundled", "folder", "url"].includes(input.sourceType)) {
    return "Choose a source type: bundled, folder, or public URL.";
  }
  if (input.sourceUri.trim().length > 500) {
    return "Source URI must be 500 characters or fewer.";
  }

  if (input.sourceType === "bundled") return null;

  const uri = input.sourceUri.trim();
  if (!uri) {
    return input.sourceType === "folder"
      ? "Watched folder path is required."
      : "A public http:// or https:// URL is required.";
  }

  if (input.sourceType === "folder") {
    if (uri.split(/[\\/]+/).includes("..")) {
      return "Watched folder must stay inside the configured watch directory.";
    }
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    return "Watched URL must be a valid http:// or https:// address.";
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "Watched URL must use http:// or https://.";
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return "Watched URL must include a host name.";
  if (
    host === "localhost" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    isBlockedIpLiteral(host) ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80")
  ) {
    return "Watched URL cannot target local, private, link-local, or internal hosts.";
  }
  return null;
}

export interface FindingReadiness {
  needsReview: boolean;
  reason: string | null;
}

/**
 * A finding is only ready for a decision when its required source quotes
 * survived the code-only exact-quote verifier. ``evidence_missing`` rows do not
 * require a policy quote because the point of the row is that no policy text
 * matched. The backend drops a failed quote and sets the row to
 * ``needs_human_review``; this mirrors that rule for display.
 */
export function findingReadiness(finding: FindingRecord): FindingReadiness {
  const note = finding.verification_note.trim();
  if (finding.impact_status === "needs_human_review") {
    return {
      needsReview: true,
      reason: note || "The model marked this row for human review.",
    };
  }
  const missing: string[] = [];
  if (!finding.regulation_quote.trim()) missing.push("regulation quote");
  if (
    (finding.impact_status === "evidence_found" || finding.impact_status === "conflict") &&
    !finding.policy_quote.trim()
  ) {
    missing.push("policy quote");
  }
  if (missing.length) {
    return {
      needsReview: true,
      reason:
        note ||
        `The ${missing.join(" and ")} did not pass exact-quote verification. Treat this DRAFT as needs human review.`,
    };
  }
  return { needsReview: false, reason: note || null };
}

/** Review order: lowest confidence first, then section ID for a stable list. */
export function sortForReview(findings: FindingRecord[]): FindingRecord[] {
  return [...findings].sort((a, b) => {
    if (a.confidence !== b.confidence) return a.confidence - b.confidence;
    return (a.new_id || a.row_id).localeCompare(b.new_id || b.row_id);
  });
}

export function filterFindings(findings: FindingRecord[], filters: FindingFilters): FindingRecord[] {
  const query = filters.query.trim().toLowerCase();
  return findings.filter((finding) => {
    if (filters.review === "approved" && !isApproved(finding)) return false;
    if (filters.review !== "all" && filters.review !== "approved" && finding.review_state !== filters.review) return false;
    if (filters.impact !== "all" && finding.impact_status !== filters.impact) return false;
    if (
      filters.changeType !== "all" &&
      finding.change_type.toLowerCase() !== filters.changeType.toLowerCase()
    ) {
      return false;
    }
    if (filters.sampleOnly && !finding.is_sample) return false;
    if (query) {
      const haystack = `${finding.old_id || ""} ${finding.new_id || ""} ${finding.row_id} ${finding.rationale} ${finding.remediation_task} ${finding.policy_label}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function buildApprovedMarkdown(findings: FindingRecord[]): string {
  return findings
    .filter(isApproved)
    .map(
      (finding, index) =>
        `## ${index + 1}. ${finding.new_id || finding.row_id} (${statusLabel(finding.impact_status)})\n` +
        `- **Task:** ${finding.remediation_task}\n` +
        `- **Policy Draft:** ${finding.draft_policy_update}\n` +
        `- **Review State:** ${finding.review_state}\n`
    )
    .join("\n");
}

const CSV_HEADERS = [
  "Section ID",
  "Change type",
  "Impact status",
  "Confidence",
  "Review state",
  "Policy",
  "Policy update",
  "Remediation task",
  "Reviewer comment",
];

export function escapeCsv(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildApprovedCsv(findings: FindingRecord[]): string {
  const rows = findings.filter(isApproved).map((finding) => [
    finding.new_id || finding.row_id,
    finding.change_type,
    statusLabel(finding.impact_status),
    finding.confidence.toFixed(2),
    finding.review_state,
    finding.policy_label,
    finding.draft_policy_update,
    finding.remediation_task,
    finding.reviewer_comment,
  ]);
  return [CSV_HEADERS, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
}

const CHANGE_PRIORITY: Record<string, number> = {
  added: 0,
  changed: 1,
  split: 2,
  merged: 3,
  removed: 4,
  unclear: 5,
  renumbered: 6,
  reworded: 7,
};

export function buildComparisonContext(comparison: FrameworkComparison | null) {
  if (!comparison) return null;
  const changes = [...comparison.changes]
    .sort(
      (a, b) =>
        (CHANGE_PRIORITY[a.change_type.toLowerCase()] ?? 9) -
        (CHANGE_PRIORITY[b.change_type.toLowerCase()] ?? 9)
    )
    .slice(0, 30)
    .map((change) => ({
      old_sections: change.old_sections.map((section) => ({ id: section.id, text: section.text.slice(0, 200) })),
      new_sections: change.new_sections.map((section) => ({ id: section.id, text: section.text.slice(0, 200) })),
      change_type: change.change_type,
      similarity: change.similarity,
      reason: change.reason,
      word_diff: change.word_diff.filter((diff) => diff.op !== "equal").slice(0, 4),
    }));
  return { metrics: comparison.metrics, counts: comparison.counts, changes };
}

export function describeDecision(decision: DecisionKind, result: DecisionResult): string {
  if (decision === "approve") return `Approved. Finding v${result.finding.version} saved.`;
  if (decision === "edit") return `Edited draft v${result.finding.version} saved for review.`;
  if (result.redrafted) return "Rejected and re-drafted. Review the new DRAFT.";
  if (result.redraft_skip_reason === "budget_exhausted") {
    return "Rejected. Re-draft skipped because the AI budget is exhausted.";
  }
  return "Rejected. The draft was not re-generated.";
}

export function hasUnverifiedSummaryItems(result: DocumentResult["result"]): boolean {
  return (
    result.summary_evidence.needs_human_review ||
    result.key_actions.some((action) => action.needs_human_review)
  );
}

export function summaryWithheld(result: DocumentResult["result"]): boolean {
  return result.summary === null;
}
