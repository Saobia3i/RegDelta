export interface Section {
  id: string;
  text: string;
}

export interface Diff {
  op: string;
  old_text: string;
  new_text: string;
}

export interface DetectedChange {
  old_sections: Section[];
  new_sections: Section[];
  change_type: string;
  similarity: number;
  reason: string;
  classification_source: string;
  unclear_for_review: boolean;
  word_diff: Diff[];
}

export interface ComparisonMetrics {
  old_sections: number;
  new_sections: number;
  gold_relationships: number;
  predicted_relationships: number;
  true_positive: number;
  false_positive: number;
  false_negative: number;
  precision: number;
  recall: number;
  unclear_count: number;
}

export interface FrameworkComparison {
  algorithm: string;
  reference: string;
  metrics: ComparisonMetrics;
  counts: Record<string, number>;
  changes: DetectedChange[];
  model_review?: { provider: string | null; model: string | null; remaining_unclear: number } | null;
  input: {
    file_name: string;
    document_type: string;
    sha256: string;
    page_count: number;
    parsed_sections: number;
  };
  old_version_source: { file: string; url: string; version: string; sha256: string } | null;
}

export interface QualityChecks {
  quote_verify_rate: number;
  verified_quotes: number;
  total_quotes: number;
  section_ids_referenced: string[];
  section_ids_grounded: boolean;
  metrics_explained: boolean;
  safe_language_passed: boolean;
  warnings: string[];
}

export interface Citation {
  id: string;
  page: number;
  quote: string;
  supports: string;
}

export interface ItemEvidence {
  citation_ids: string[];
  needs_human_review: boolean;
  unverified_pages: number[];
}

export interface SummaryAction extends ItemEvidence {
  action: string;
  owner_suggestion: string;
}

export interface DocumentResult {
  result: {
    summary: string | null;
    bangla_summary: string | null;
    summary_evidence: ItemEvidence;
    draft_policy_update?: string | null;
    key_actions: SummaryAction[];
    citations: Citation[];
    needs_human_review: boolean;
  };
  quality_checks?: QualityChecks;
  client_profile?: Record<string, string>;
  run: {
    provider: string;
    model: string;
    request_id: string | null;
    input_tokens: number;
    output_tokens: number;
    cost_usd: number | null;
    latency_ms: number;
  };
  source: {
    file_name: string;
    source_label: string;
    document_type: string;
    page_count: number;
    extracted_characters: number;
    sha256: string;
  };
}

export interface ProviderInfo {
  provider: string;
  label: string;
  available: boolean;
  default_model: string;
  models: string[];
  local: boolean;
}

export interface ProvidersPayload {
  active_provider: string;
  active_model: string;
  fallback_chain: string[];
  providers: ProviderInfo[];
}

export type {
  WatchCheckResponse,
  WatchSource,
  WatchSourceResult,
  WatchSourceType,
} from "./watchTypes";

export interface PolicyOption {
  id: string;
  title: string;
  filename: string;
  status: string;
  is_sample: boolean;
  preview: string;
  body_markdown: string;
}

export type ImpactStatus = "evidence_found" | "evidence_missing" | "conflict" | "needs_human_review";
export type ReviewState = "draft" | "approved" | "edited" | "rejected";
export type DecisionKind = "approve" | "edit" | "reject";

export interface RevisionEntry {
  version: number;
  action: string;
  comment: string;
  timestamp: string;
  previous_policy_update?: string;
  previous_remediation_task?: string;
}

export interface FindingRecord {
  id: string;
  row_id: string;
  old_id: string | null;
  new_id: string | null;
  change_type: string;
  impact_status: ImpactStatus;
  confidence: number;
  rationale: string;
  regulation_quote: string;
  policy_quote: string;
  policy_quote_page: number | null;
  verification_note: string;
  draft_policy_update: string;
  remediation_task: string;
  bangla_summary: string;
  policy_label: string;
  is_sample: boolean;
  review_state: ReviewState;
  reviewer_comment: string;
  reviewed_at: string | null;
  revision_count: number;
  revision_history?: RevisionEntry[];
  version: number;
}

export interface ClientProfile {
  industry: string;
  policy_tone: string;
  jurisdiction: string;
  preferred_language: string;
}

export interface ProviderChoice {
  provider: string;
  model: string;
}

export interface ImpactSummary {
  summary: string;
  bangla_summary: string;
  provider: string;
  model: string;
  verify_rate: number | null;
  is_sample: boolean;
  policy_label: string | null;
}

export type RunKind = "analysis" | "impact";

export interface LastRun {
  kind: RunKind;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number | null;
  latencyMs: number;
  at: number;
  requestId?: string | null;
  mock?: boolean;
}

export interface FindingFilters {
  review: string;
  impact: string;
  changeType: string;
  sampleOnly: boolean;
  query: string;
}

export interface DecisionPayload {
  decision: DecisionKind;
  comment: string;
  expected_version: number;
  edited_policy_update?: string;
  edited_remediation_task?: string;
  redraft_on_reject?: boolean;
}

export interface DecisionResult {
  finding: FindingRecord;
  redrafted: boolean;
  redraft_skip_reason: string | null;
}

export interface ImpactResponse {
  result: { summary: string; bangla_summary: string; changes: FindingRecord[] };
  run: {
    id?: string;
    provider: string;
    model: string;
    request_id?: string | null;
    input_tokens: number;
    output_tokens: number;
    cost_usd: number | null;
    latency_ms: number;
  };
  verification?: { quote_verify_rate: number };
  source?: { is_sample?: boolean; policy_file?: string };
}
