import { lazy, Suspense, useEffect, useState, type ChangeEvent } from "react";
import { api, hasToken } from "../api";
import { go, useMe } from "../ui";
import "./regulatory-changes.css";

const RegulatoryAnalyticsCharts = lazy(() => import("./RegulatoryAnalyticsCharts"));
const RegulatoryImpactCharts = lazy(() => import("./RegulatoryImpactCharts"));

type Section = { id: string; text: string };
type Diff = { op: string; old_text: string; new_text: string };
type DetectedChange = {
  old_sections: Section[];
  new_sections: Section[];
  change_type: string;
  similarity: number;
  reason: string;
  classification_source: string;
  unclear_for_review: boolean;
  word_diff: Diff[];
};
type FrameworkComparison = {
  algorithm: string;
  reference: string;
  metrics: {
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
  };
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
};
type QualityChecks = {
  quote_verify_rate: number;
  verified_quotes: number;
  total_quotes: number;
  section_ids_referenced: string[];
  section_ids_grounded: boolean;
  metrics_explained: boolean;
  safe_language_passed: boolean;
  warnings: string[];
};
type Citation = { id: string; page: number; quote: string; supports: string };
type ItemEvidence = { citation_ids: string[]; needs_human_review: boolean; unverified_pages: number[] };
type DocumentResult = {
  result: {
    summary: string | null;
    bangla_summary: string | null;
    summary_evidence: ItemEvidence;
    draft_policy_update?: string | null;
    key_actions: ({ action: string; owner_suggestion: string } & ItemEvidence)[];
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
};
type ProviderInfo = {
  provider: string;
  label: string;
  available: boolean;
  default_model: string;
  models: string[];
  local: boolean;
};
type ProvidersPayload = {
  active_provider: string;
  active_model: string;
  fallback_chain: string[];
  providers: ProviderInfo[];
};
type WatchSource = {
  id: string;
  name: string;
  framework_code: string;
  source_type: string;
  source_uri: string;
  last_sha256: string | null;
  last_version_label: string | null;
  last_checked_at: string | null;
  last_change_detected_at: string | null;
  status: string;
  last_result?: { new_version_detected?: boolean; current_sha256?: string; version_label?: string; checked_at?: string } | null;
};
type PolicyOption = {
  id: string;
  title: string;
  filename: string;
  status: string;
  is_sample: boolean;
  preview: string;
  body_markdown: string;
};
type FindingRecord = {
  id: string;
  row_id: string;
  old_id: string | null;
  new_id: string | null;
  change_type: string;
  impact_status: "evidence_found" | "evidence_missing" | "conflict" | "needs_human_review";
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
  review_state: "draft" | "approved" | "edited" | "rejected";
  reviewer_comment: string;
  reviewed_at: string | null;
  revision_count: number;
  revision_history?: { version: number; action: string; comment: string; timestamp: string }[];
  version: number;
};

const IMPACT_LABELS: Record<string, string> = {
  evidence_found: "Evidence found",
  evidence_missing: "Evidence missing",
  conflict: "Conflict",
  needs_human_review: "Needs human review",
};

function EvidenceStatus({ evidence, citations }: { evidence: ItemEvidence; citations: Citation[] }) {
  const pages = [...new Set(citations.filter((citation) => evidence.citation_ids.includes(citation.id)).map((citation) => citation.page))];
  return (
    <p className="rd-chart-note">
      {evidence.needs_human_review && (
        <>
          <strong className="rd-impact-status needs_human_review">Needs review</strong>{" "}
          {evidence.unverified_pages.length
            ? `Could not verify a quote on ${evidence.unverified_pages.length === 1 ? "page" : "pages"} ${evidence.unverified_pages.join(", ")}.`
            : "One or more source references could not be verified."}
        </>
      )}
      {pages.length > 0 && ` Verified quote${pages.length === 1 ? " on page" : "s on pages"} ${pages.join(", ")}.`}
    </p>
  );
}

export default function RegulatoryDocumentAnalyzer() {
  const me = useMe();
  const tenants = me.memberships.filter((m) => m.permissions.includes("ai.run"));
  const needsLogin = !hasToken();
  const [tenantId, setTenantId] = useState(tenants[0]?.tenant_id || "");

  // Step 1: Watch source state
  const [watchSources, setWatchSources] = useState<WatchSource[]>([]);
  const [watchBusy, setWatchBusy] = useState(false);
  const [watchBanner, setWatchBanner] = useState<string | null>(null);
  const [showAddWatch, setShowAddWatch] = useState(false);
  const [newWatchName, setNewWatchName] = useState("");
  const [newWatchType, setNewWatchType] = useState<"url" | "folder">("url");
  const [newWatchUri, setNewWatchUri] = useState("");

  // Provider & client profile state
  const [providerCatalog, setProviderCatalog] = useState<ProvidersPayload | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string>("auto");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [clientIndustry, setClientIndustry] = useState("Financial Services / Banking");
  const [policyTone, setPolicyTone] = useState("formal_regulatory");
  const [jurisdiction, setJurisdiction] = useState("NIST CSF 2.0");
  const [preferredLanguage, setPreferredLanguage] = useState("bilingual_en_bn");
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  // Step 2 & 4-5 Upload + AI Summary #2 state
  const [file, setFile] = useState<File | null>(null);
  const [resolveUnclear, setResolveUnclear] = useState(false);
  const [comparison, setComparison] = useState<FrameworkComparison | null>(null);
  const [comparisonBusy, setComparisonBusy] = useState(false);
  const [analysis, setAnalysis] = useState<DocumentResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllDiff, setShowAllDiff] = useState(false);

  // Steps 3-6 Policy impact + persistent human approvals + local action export state
  const [policies, setPolicies] = useState<PolicyOption[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>("sample");
  const [customPolicyText, setCustomPolicyText] = useState("");
  const [impactBusy, setImpactBusy] = useState(false);
  const [impactError, setImpactError] = useState<string | null>(null);
  const [impactSummary, setImpactSummary] = useState<{ summary: string; bangla_summary: string; provider: string; model: string; verify_rate: number; is_sample: boolean } | null>(null);
  const [findings, setFindings] = useState<FindingRecord[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPolicyText, setEditPolicyText] = useState("");
  const [editTaskText, setEditTaskText] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState("");
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [filterReview, setFilterReview] = useState<string>("all");
  const [filterImpact, setFilterImpact] = useState<string>("all");
  const [filterSampleOnly, setFilterSampleOnly] = useState<boolean>(false);
  const [filterQuery, setFilterQuery] = useState<string>("");

  useEffect(() => {
    if (!tenantId && tenants.length) setTenantId(tenants[0].tenant_id);
  }, [tenantId, tenants]);

  useEffect(() => {
    if (needsLogin || !tenantId) return;
    api.get<ProvidersPayload>("/v1/regulatory/ai-providers").then(setProviderCatalog).catch(() => {});
    api.get<WatchSource[]>(`/v1/regulatory/watch-sources?tenant_id=${tenantId}`).then(setWatchSources).catch(() => {});
    api.get<{ industry: string; policy_tone: string; jurisdiction: string; preferred_language: string }>(`/v1/regulatory/profile?tenant_id=${tenantId}`).then((prof) => {
      if (prof.industry) setClientIndustry(prof.industry);
      if (prof.policy_tone) setPolicyTone(prof.policy_tone);
      if (prof.jurisdiction) setJurisdiction(prof.jurisdiction);
      if (prof.preferred_language) setPreferredLanguage(prof.preferred_language);
    }).catch(() => {});
    api.get<PolicyOption[]>(`/v1/regulatory/policies?tenant_id=${tenantId}`).then((rows) => {
      setPolicies(rows);
      if (rows.length && !selectedPolicyId) setSelectedPolicyId(rows[0].id);
    }).catch(() => {});
    api.get<FindingRecord[]>(`/v1/regulatory/findings?tenant_id=${tenantId}`).then(setFindings).catch(() => {});
  }, [needsLogin, tenantId]);

  async function saveProfileDefaults() {
    if (!tenantId) return;
    setProfileSavedMsg(null);
    try {
      await api.putJson("/v1/regulatory/profile", {
        tenant_id: tenantId,
        industry: clientIndustry,
        policy_tone: policyTone,
        jurisdiction,
        preferred_language: preferredLanguage,
      });
      setProfileSavedMsg("Profile defaults saved for workspace.");
    } catch (e) {
      setProfileSavedMsg(e instanceof Error ? e.message : "Could not save profile.");
    }
  }

  async function addWatchSource() {
    if (!tenantId || !newWatchName.trim() || !newWatchUri.trim()) return;
    setWatchBusy(true);
    setWatchBanner(null);
    try {
      await api.post("/v1/regulatory/watch-sources", {
        tenant_id: tenantId,
        name: newWatchName.trim(),
        source_type: newWatchType,
        source_uri: newWatchUri.trim(),
      });
      const updated = await api.get<WatchSource[]>(`/v1/regulatory/watch-sources?tenant_id=${tenantId}`);
      setWatchSources(updated);
      setNewWatchName("");
      setNewWatchUri("");
      setShowAddWatch(false);
      setWatchBanner("Custom watched source registered.");
    } catch (e) {
      setWatchBanner(e instanceof Error ? e.message : "Could not register watch source.");
    } finally {
      setWatchBusy(false);
    }
  }

  async function checkWatchedSourceNow() {
    if (!tenantId) return;
    setWatchBusy(true);
    setWatchBanner(null);
    try {
      const res = await api.post<{ new_version_detected?: boolean; current_sha256?: string; version_label?: string }>("/v1/regulatory/watch-sources/check", {
        tenant_id: tenantId,
        source_id: watchSources[0]?.id || null,
        async_job: false,
      });
      setWatchBanner(
        res.new_version_detected
          ? `New regulatory version detected (${res.version_label || "updated"}) · SHA-256 ${res.current_sha256?.slice(0, 16)}…`
          : `No change detected since last check · SHA-256 ${res.current_sha256?.slice(0, 16)}…`
      );
      const updated = await api.get<WatchSource[]>(`/v1/regulatory/watch-sources?tenant_id=${tenantId}`);
      setWatchSources(updated);
    } catch (e) {
      setWatchBanner(e instanceof Error ? e.message : "Watch check failed.");
    } finally {
      setWatchBusy(false);
    }
  }

  async function compareUpload(upload: File, workspace: string) {
    setComparisonBusy(true);
    setError(null);
    const form = new FormData();
    form.append("tenant_id", workspace);
    form.append("file", upload);
    form.append("resolve_unclear", String(resolveUnclear));
    if (selectedProvider !== "auto") form.append("provider_override", selectedProvider);
    if (selectedModel.trim()) form.append("model_override", selectedModel.trim());
    try {
      const response = await api.form<FrameworkComparison>("/v1/regulatory/compare-framework-upload", form);
      setComparison(response);
    } catch (e) {
      setComparison(null);
      setError(e instanceof Error ? e.message : "Uploaded document could not be compared.");
    } finally {
      setComparisonBusy(false);
    }
  }

  useEffect(() => {
    if (file && tenantId && !comparison && !comparisonBusy && !error) {
      void compareUpload(file, tenantId);
    }
  }, [file, tenantId, comparison, comparisonBusy, error]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0] || null;
    setFile(selected);
    setComparison(null);
    setAnalysis(null);
    setError(null);
    setShowAllDiff(false);
  }

  async function analyzeDocument() {
    if (!file || !tenantId) return;
    setBusy(true);
    setError(null);
    setAnalysis(null);
    const form = new FormData();
    form.append("tenant_id", tenantId);
    form.append("source_label", "user_original");
    form.append("file", file);
    form.append("client_industry", clientIndustry);
    form.append("policy_tone", policyTone);
    form.append("jurisdiction", jurisdiction);
    form.append("preferred_language", preferredLanguage);
    if (selectedProvider !== "auto") form.append("provider_override", selectedProvider);
    if (selectedModel.trim()) form.append("model_override", selectedModel.trim());
    if (comparison) {
      const priority: Record<string, number> = {
        added: 0, changed: 1, split: 2, merged: 3, removed: 4, unclear: 5, renumbered: 6, reworded: 7,
      };
      const topChanges = [...comparison.changes]
        .sort((a, b) => (priority[a.change_type.toLowerCase()] ?? 9) - (priority[b.change_type.toLowerCase()] ?? 9))
        .slice(0, 30)
        .map((c) => ({
          old_sections: c.old_sections.map((s) => ({ id: s.id, text: s.text.slice(0, 200) })),
          new_sections: c.new_sections.map((s) => ({ id: s.id, text: s.text.slice(0, 200) })),
          change_type: c.change_type,
          similarity: c.similarity,
          reason: c.reason,
          word_diff: c.word_diff.filter((d) => d.op !== "equal").slice(0, 4),
        }));
      form.append("comparison_context", JSON.stringify({ metrics: comparison.metrics, counts: comparison.counts, changes: topChanges }));
    }
    try {
      const response = await api.form<DocumentResult>("/v1/regulatory/analyze-upload", form);
      setAnalysis(response);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI analysis failed. No result was created.");
    } finally {
      setBusy(false);
    }
  }

  async function runPolicyImpact() {
    if (!tenantId) return;
    setImpactBusy(true);
    setImpactError(null);
    const form = new FormData();
    form.append("tenant_id", tenantId);
    form.append("client_industry", clientIndustry);
    form.append("policy_tone", policyTone);
    form.append("jurisdiction", jurisdiction);
    form.append("preferred_language", preferredLanguage);
    if (selectedProvider !== "auto") form.append("provider_override", selectedProvider);
    if (selectedModel.trim()) form.append("model_override", selectedModel.trim());
    if (selectedPolicyId === "sample") {
      form.append("use_sample_policy", "true");
      form.append("policy_label", "SAMPLE Client Access Policy");
    } else if (selectedPolicyId === "custom") {
      form.append("policy_text", customPolicyText);
      form.append("policy_label", "Custom pasted client policy");
    } else {
      form.append("policy_id", selectedPolicyId);
    }
    try {
      const resp = await api.form<{
        result: { summary: string; bangla_summary: string; changes: FindingRecord[] };
        run: { provider: string; model: string };
        verification?: { quote_verify_rate: number };
        source: { is_sample?: boolean };
      }>("/v1/regulatory/analyze-impact", form);
      setImpactSummary({
        summary: resp.result.summary,
        bangla_summary: resp.result.bangla_summary,
        provider: resp.run.provider,
        model: resp.run.model,
        verify_rate: resp.verification?.quote_verify_rate ?? 1,
        is_sample: !!resp.source?.is_sample,
      });
      setFindings((prev) => [...resp.result.changes, ...prev.filter((p) => !resp.result.changes.some((n) => n.id === p.id))]);
    } catch (e) {
      setImpactError(e instanceof Error ? e.message : "Policy impact mapping failed.");
    } finally {
      setImpactBusy(false);
    }
  }

  async function submitDecision(finding: FindingRecord, decision: "approve" | "edit" | "reject") {
    setActionBusyId(finding.id);
    setImpactError(null);
    try {
      const payload: Record<string, unknown> = {
        decision,
        expected_version: finding.version,
        comment: decision === "reject" ? rejectComment : decision === "edit" ? "Consultant edited draft" : "Approved by reviewer",
      };
      if (decision === "edit") {
        payload.edited_policy_update = editPolicyText;
        payload.edited_remediation_task = editTaskText;
      }
      const res = await api.post<{ finding: FindingRecord; redrafted: boolean; redraft_skip_reason?: string | null }>(`/v1/regulatory/findings/${finding.id}/decision`, payload);
      setFindings((prev) => prev.map((f) => (f.id === finding.id ? res.finding : f)));
      if (res.redraft_skip_reason === "budget_exhausted") {
        setImpactError("Rejection saved. The AI budget was exhausted, so a new draft was skipped.");
      }
      setEditingId(null);
      setRejectingId(null);
      setRejectComment("");
    } catch (e) {
      setImpactError(e instanceof Error ? e.message : "Could not save review decision.");
    } finally {
      setActionBusyId(null);
    }
  }

  function exportApprovedMarkdown() {
    const approved = findings.filter((f) => f.review_state === "approved" || f.review_state === "edited");
    if (!approved.length) {
      setExportNotice("Approve at least one finding before exporting action items.");
      return;
    }
    const md = approved
      .map((f, i) => `## ${i + 1}. ${f.new_id || f.row_id} (${IMPACT_LABELS[f.impact_status] || f.impact_status})\n- **Task:** ${f.remediation_task}\n- **Policy Draft:** ${f.draft_policy_update}\n- **Review State:** ${f.review_state}\n`)
      .join("\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "regdelta-approved-actions.md";
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice(`Exported ${approved.length} approved action item(s) to regdelta-approved-actions.md.`);
  }

  const activeProviderModels = providerCatalog?.providers.find((p) => p.provider === selectedProvider)?.models || [];
  const hasInput = !!file;
  const shownChanges = comparison?.changes.slice(0, showAllDiff ? comparison.changes.length : 8) || [];
  const verifiedCitations = analysis?.result.citations.length || 0;
  const hasUnverifiedItems = analysis && (analysis.result.summary_evidence.needs_human_review
    || analysis.result.key_actions.some((action) => action.needs_human_review));
  const approvedCount = findings.filter((f) => f.review_state === "approved" || f.review_state === "edited").length;
  const filteredFindings = findings.filter((f) => {
    if (filterReview === "approved" && f.review_state !== "approved" && f.review_state !== "edited") return false;
    if (filterReview !== "all" && filterReview !== "approved" && f.review_state !== filterReview) return false;
    if (filterImpact !== "all" && f.impact_status !== filterImpact) return false;
    if (filterSampleOnly && !f.is_sample) return false;
    if (filterQuery.trim()) {
      const q = filterQuery.trim().toLowerCase();
      const hay = `${f.old_id || ""} ${f.new_id || ""} ${f.row_id} ${f.rationale} ${f.remediation_task} ${f.policy_label}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const primaryWatch = watchSources[0];

  const pipeline = [
    { n: "01", title: "Detect & ingest", state: comparison || primaryWatch?.last_sha256 ? "done" : hasInput ? "partial" : "ready", badge: primaryWatch?.last_sha256 ? "SHA-256 tracked" : comparison ? comparison.input.parsed_sections + " sections parsed" : "Ready", body: "Check watched regulatory sources or upload a versioned PDF with SHA-256 provenance." },
    { n: "02", title: "Compare versions", state: comparison ? "done" : "pending", badge: comparison ? comparison.changes.length + " detected changes" : "After PDF parsing", body: "Deterministic Hungarian diff with optional LLM labeling for borderline unclear matches." },
    { n: "03", title: "Map client policy", state: findings.length ? "done" : "pending", badge: findings.length ? findings.length + " mapped findings" : "Run Step 3 below", body: "Maps changes to workspace or SAMPLE client policy into 4 safe statuses." },
    { n: "04", title: "Draft (profile-aware)", state: analysis && !analysis.result.summary ? "partial" : analysis || findings.length ? "done" : "pending", badge: analysis ? `Live · ${analysis.run.provider}` : "DRAFT tagged", body: "Tailors policy amendments, fix tasks, and Bangla summaries to the client profile." },
    { n: "05", title: "Verify quotes (code)", state: hasUnverifiedItems ? "partial" : analysis || findings.length ? "done" : "pending", badge: analysis ? verifiedCitations + " verified quotes" : "Code-only verifier", body: "Strips unverified quotes; downgrades zero-quote or low-confidence items to review." },
    { n: "06", title: "Human approval", state: approvedCount > 0 ? "done" : "gate", badge: approvedCount ? `${approvedCount} approved` : "Reviewer required", body: "Persisted Approve / Edit / Reject loop with audit history and rejection re-drafting." },
    { n: "07", title: "External action", state: "gate", badge: "Not triggered", body: "External actions are not triggered automatically; export approved action plans locally as Markdown." },
  ];

  return (
    <div className="regdelta-workbench">
      <header className="rd-hero-header">
        <div>
          <div className="rd-eyebrow">REGDELTA · DETECT · VERIFY · COMPLY</div>
          <h1>Regulatory Change Intelligence Workbench</h1>
        </div>
        {providerCatalog && (
          <div className="rd-hero-badges">
            <span className="rd-chip">
              <span className="rd-dot" />
              Active: {providerCatalog.active_provider.toUpperCase()} ({providerCatalog.active_model})
            </span>
            {providerCatalog.fallback_chain.length > 0 && (
              <span className="rd-chip">Fallback: {providerCatalog.fallback_chain.join(" → ")}</span>
            )}
          </div>
        )}
      </header>

      {/* Step 1: Autonomous Watch Source Monitor */}
      {!needsLogin && tenantId && (
        <section className="rd-watch-bar" aria-label="Step 1 watched source monitor">
          <div>
            <span className="rd-kicker">STEP 1 · AUTONOMOUS VERSION WATCH</span>
            <div>
              <b>{primaryWatch?.name || "NIST CSF Public Source Monitor"}</b>{" "}
              {primaryWatch?.last_sha256 && <code>SHA-256 {primaryWatch.last_sha256.slice(0, 16)}…</code>}
            </div>
            {watchBanner && <small>{watchBanner}</small>}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn sm" type="button" onClick={() => setShowAddWatch((v) => !v)}>
              {showAddWatch ? "Close" : "+ Add watch source"}
            </button>
            <button className="btn sm" type="button" disabled={watchBusy} onClick={checkWatchedSourceNow}>
              {watchBusy ? "Checking SHA-256…" : "Check watched source now"}
            </button>
          </div>
          {showAddWatch && (
            <div className="rd-edit-box" style={{ width: "100%" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 2fr auto", gap: 8 }}>
                <input value={newWatchName} onChange={(e) => setNewWatchName(e.target.value)} placeholder="Source name (e.g. Bangladesh Bank Circular)" />
                <select value={newWatchType} onChange={(e) => setNewWatchType(e.target.value as "url" | "folder")}>
                  <option value="url">Public URL</option>
                  <option value="folder">Watched Folder</option>
                </select>
                <input value={newWatchUri} onChange={(e) => setNewWatchUri(e.target.value)} placeholder={newWatchType === "url" ? "https://example.org/regulation.pdf" : "relative/path/inside/watch-dir"} />
                <button className="btn primary sm" type="button" disabled={watchBusy || !newWatchName.trim() || !newWatchUri.trim()} onClick={addWatchSource}>
                  Register
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <section className="rd-hero-input card">
        <div className="rd-hero-input-head">
          <div>
            <span className="rd-kicker">STEPS 1–5 · FRAMEWORK UPLOAD, PROFILE &amp; AI SUMMARY</span>
            <h2>Upload NIST CSF 2.0 &amp; Configure Client Profile</h2>
          </div>
        </div>

        <label className="rd-upload-drop">
          <input type="file" accept=".pdf,application/pdf,.txt,.md" onChange={chooseFile} disabled={busy} />
          <span className="rd-upload-icon">↑</span>
          <b>{file ? file.name : "Choose the NIST CSF 2.0 PDF (or regulatory text)"}</b>
          <small>{file ? (file.size / 1024).toFixed(1) + " KB · selected from your device" : "Text-based PDF, TXT, or Markdown · up to 12 MB"}</small>
        </label>

        {tenants.length === 1 && (
          <div className="rd-workspace-scope">
            <small>WORKSPACE FOR THIS RUN · ACCESS SCOPED</small>
            <b>{tenants[0].tenant_name || "Client workspace"}</b>
          </div>
        )}
        {tenants.length > 1 && (
          <label className="rd-tenant-select">
            Choose workspace for this run
            <select value={tenantId} onChange={(event) => { setTenantId(event.target.value); setComparison(null); setAnalysis(null); setError(null); }}>
              <option value="">Select a workspace</option>
              {tenants.map((tenant) => <option key={tenant.tenant_id} value={tenant.tenant_id}>{tenant.tenant_name}</option>)}
            </select>
          </label>
        )}

        {/* Client Profile + AI Provider / Model Selection */}
        <div className="rd-profile-grid" aria-label="Client profile and AI model settings">
          <label>
            Client Industry
            <select value={clientIndustry} onChange={(e) => setClientIndustry(e.target.value)}>
              <option value="Financial Services / Banking">Financial Services / Banking</option>
              <option value="B2B SaaS / Cloud Platform">B2B SaaS / Cloud Platform</option>
              <option value="Healthcare / MedTech">Healthcare / MedTech</option>
              <option value="E-Commerce / Fintech">E-Commerce / Fintech</option>
            </select>
          </label>
          <label>
            Policy Drafting Tone
            <select value={policyTone} onChange={(e) => setPolicyTone(e.target.value)}>
              <option value="formal_regulatory">Formal Regulatory</option>
              <option value="concise_operational">Concise Operational</option>
              <option value="board_executive">Board / Executive</option>
            </select>
          </label>
          <label>
            Jurisdiction / Framework
            <select value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)}>
              <option value="NIST CSF 2.0">NIST CSF 2.0</option>
              <option value="Bangladesh Bank ICT Guidelines">Bangladesh Bank ICT Guidelines</option>
              <option value="Dual: NIST CSF 2.0 + Bangladesh Bank">Dual: NIST CSF 2.0 + Bangladesh Bank</option>
            </select>
          </label>
          <label>
            Preferred Output Language
            <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
              <option value="bilingual_en_bn">Bilingual (English + বাংলা)</option>
              <option value="en">English primary</option>
              <option value="bn">Bangla primary (বাংলা)</option>
            </select>
          </label>
          <label>
            AI Provider
            <select value={selectedProvider} onChange={(e) => { setSelectedProvider(e.target.value); setSelectedModel(""); }}>
              <option value="auto">Auto (Local Ollama → Cloud Fallback)</option>
              {providerCatalog?.providers.map((p) => (
                <option key={p.provider} value={p.provider} disabled={!p.available}>
                  {p.label} {p.available ? "(ready)" : "(not configured)"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Model Override (optional)
            {activeProviderModels.length > 0 ? (
              <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
                <option value="">Default ({providerCatalog?.providers.find((p) => p.provider === selectedProvider)?.default_model})</option>
                {activeProviderModels.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <input value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} placeholder="Auto-selected model" />
            )}
          </label>
          <label style={{ gridColumn: "span 2", alignSelf: "end" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={resolveUnclear} onChange={(e) => setResolveUnclear(e.target.checked)} style={{ width: 16, height: 16 }} />
                Resolve borderline <code>unclear</code> diff pairs with AI model (Step 2)
              </span>
              <button className="btn sm" type="button" disabled={!tenantId} onClick={saveProfileDefaults}>
                Save profile defaults
              </button>
            </span>
            {profileSavedMsg && <small>{profileSavedMsg}</small>}
          </label>
        </div>

        {needsLogin && (
          <div className="rd-auth-required" role="status">
            <span>Sign in to run the FastAPI code comparison and configured AI model.</span>
            <button className="btn sm" onClick={() => go("/login")}>Sign in</button>
          </div>
        )}
        {!needsLogin && tenants.length === 0 && (
          <div className="rd-auth-required" role="status">This account has no workspace permission to analyze documents.</div>
        )}

        {comparisonBusy && <div className="rd-code-method" role="status">Reading the selected PDF and extracting CSF 2.0 sections…</div>}
        {comparison && (
          <section className="rd-code-detection" aria-label="Comparison derived from uploaded PDF">
            <div className="rd-dashboard-heading">
              <div><span className="rd-kicker">CODE COMPARISON · DERIVED FROM THIS PDF</span><h3>Framework change detection</h3></div>
              <span>{comparison.metrics.old_sections} old sections · {comparison.metrics.new_sections} sections from uploaded PDF</span>
            </div>
            <div className="rd-doc-source">
              <b>Uploaded input · {comparison.input.file_name}</b>
              <span>{comparison.input.page_count} pages · {comparison.input.parsed_sections} CSF sections parsed from file</span>
              <code>SHA-256 {comparison.input.sha256}</code>
            </div>
            <div className="rd-code-metrics">
              <article><small>PRECISION VS NIST OLIR</small><b>{(comparison.metrics.precision * 100).toFixed(1)}%</b></article>
              <article><small>RECALL VS NIST OLIR</small><b>{(comparison.metrics.recall * 100).toFixed(1)}%</b></article>
              <article><small>GOLD RELATIONSHIPS</small><b>{comparison.metrics.gold_relationships}</b></article>
              <article><small>UNCLEAR MATCHES</small><b>{comparison.metrics.unclear_count}</b></article>
            </div>
            <div className="rd-code-counts">
              {Object.entries(comparison.counts).map(([name, count]) => <span key={name}><b>{count}</b> {name}</span>)}
            </div>
            <details className="rd-code-table">
              <summary>Inspect uploaded-PDF changes and word-level diff ({comparison.changes.length})</summary>
              <div className="rd-code-table-scroll">
                <table>
                  <thead><tr><th>CSF 1.1 ID</th><th>Uploaded CSF 2.0 ID</th><th>Classification</th><th>Similarity</th><th>Word diff</th></tr></thead>
                  <tbody>
                    {shownChanges.map((item, index) => (
                      <tr key={item.old_sections.map((section) => section.id).join("+") + "-" + item.new_sections.map((section) => section.id).join("+") + "-" + index}>
                        <td>{item.old_sections.map((section) => section.id).join(" + ") || "—"}</td>
                        <td>{item.new_sections.map((section) => section.id).join(" + ") || "—"}</td>
                        <td><b>{item.change_type}</b><small>{item.classification_source === "model" ? "Model reviewed borderline" : "Code"}</small><small>{item.reason}</small></td>
                        <td>{(item.similarity * 100).toFixed(1)}%</td>
                        <td><details><summary>View diff</summary>{item.word_diff.length ? item.word_diff.map((diff, i) => <span className="rd-word-diff" data-op={diff.op} key={i}>{diff.old_text && <del>{diff.old_text}</del>}{diff.new_text && <ins>{diff.new_text}</ins>}</span>) : <span>No wording changes.</span>}</details></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {comparison.changes.length > 8 && <button className="btn sm" type="button" onClick={() => setShowAllDiff((value) => !value)}>{showAllDiff ? "Show first 8" : "Show all changes"}</button>}
            </details>
          </section>
        )}

        <section className="rd-pipeline" aria-label="Seven-step document workflow">
          <div className="rd-pipeline-head">
            <div><span className="rd-kicker">REGDELTA · 7-STEP WORKFLOW</span><h3>Detect → Compare → Map → Draft → Verify → Approve → Act</h3></div>
            <span>Live status · this workspace</span>
          </div>
          <ol className="rd-pipeline-grid">
            {pipeline.map((step) => <li className="rd-pipeline-step" data-state={step.state} key={step.n}><span className="rd-pipeline-number">{step.n}</span><div><b>{step.title}</b><small>{step.body}</small></div><em>{step.badge}</em></li>)}
          </ol>
        </section>

        <div className="rd-submit-row">
          <span>Every AI-generated summary, policy update, and action item is marked DRAFT and checked by code.</span>
          <button className="btn primary" disabled={busy || !tenantId || !file} onClick={analyzeDocument}>{busy ? "Reading and analyzing your PDF…" : "Generate AI summary and action plan"}</button>
        </div>
        {error && <div className="rd-ai-error" role="alert"><b>Analysis did not complete.</b> {error}</div>}
      </section>

      {analysis && (
        <section className="rd-ai-result" aria-live="polite">
          <div className="rd-ai-result-head">
            <div>
              <span className="rd-kicker">
                OUTPUT · {analysis.run.provider === "ollama" ? "LOCAL OLLAMA" : analysis.run.provider.toUpperCase()} ({analysis.run.model})
              </span>
              <h2>Document summary and action plan <span className="rd-draft-pill">DRAFT</span></h2>
            </div>
            <span className={"rd-impact-status " + (analysis.result.needs_human_review ? "needs_human_review" : "evidence_found")}>
              {analysis.result.needs_human_review ? "Needs human review" : "Evidence found · Draft ready"}
            </span>
          </div>

          {analysis.quality_checks && (
            <div className="rd-checker-bar" aria-label="AI Summary Checker results">
              <span className={"rd-checker-pill " + (analysis.quality_checks.quote_verify_rate >= 1 ? "ok" : "warn")}>
                Quotes verified: {analysis.quality_checks.verified_quotes}/{analysis.quality_checks.total_quotes} ({(analysis.quality_checks.quote_verify_rate * 100).toFixed(0)}%)
              </span>
              <span className={"rd-checker-pill " + (analysis.quality_checks.section_ids_grounded ? "ok" : "warn")}>
                Section IDs grounded: {analysis.quality_checks.section_ids_grounded ? "✓ Pass" : "⚠ Review"}
              </span>
              <span className={"rd-checker-pill " + (analysis.quality_checks.metrics_explained ? "ok" : "warn")}>
                Metrics prose: {analysis.quality_checks.metrics_explained ? "✓ Explained" : "⚠ Check"}
              </span>
              <span className={"rd-checker-pill " + (analysis.quality_checks.safe_language_passed ? "ok" : "warn")}>
                Safe language: {analysis.quality_checks.safe_language_passed ? "✓ Pass" : "⚠ Sanitized"}
              </span>
            </div>
          )}

          {analysis.result.summary ? (
            <div className="rd-result-grid">
              <article className="rd-result-card">
                <span className="rd-kicker">ENGLISH SUMMARY · <span className="rd-draft-pill">DRAFT</span></span>
                <p style={{ whiteSpace: "pre-line" }}>{analysis.result.summary}</p>
              </article>
              <article className="rd-result-card rd-bangla-card">
                <span className="rd-kicker">BANGLA ACTION SUMMARY · <span className="rd-draft-pill">DRAFT</span></span>
                <p lang="bn" style={{ whiteSpace: "pre-line" }}>{analysis.result.bangla_summary}</p>
                <small>Bangla reviewer approval is required before client use.</small>
              </article>
            </div>
          ) : <p>The English and Bangla summaries were withheld because their evidence could not be verified.</p>}
          <EvidenceStatus evidence={analysis.result.summary_evidence} citations={analysis.result.citations} />

          {analysis.result.draft_policy_update && (
            <article className="rd-result-card" style={{ marginTop: 12 }}>
              <span className="rd-kicker">PROFILE-TAILORED POLICY AMENDMENT · <span className="rd-draft-pill">DRAFT</span></span>
              <p style={{ whiteSpace: "pre-line" }}>{analysis.result.draft_policy_update}</p>
            </article>
          )}

          <div className="rd-fix-grid" style={{ marginTop: 12 }}>
            {analysis.result.key_actions.map((action, index) => (
              <section key={index}>
                <span className="rd-kicker">DRAFT ACTION {index + 1}</span>
                <p>{action.action}</p>
                <small>Suggested owner: {action.owner_suggestion}</small>
                <EvidenceStatus evidence={action} citations={analysis.result.citations} />
              </section>
            ))}
          </div>
          <div className="rd-change-list">
            {analysis.result.citations.map((citation, index) => (
              <article className="rd-change-card" key={citation.id}>
                <header>
                  <div><span className="rd-kicker">SOURCE CITATION {index + 1} · PAGE {citation.page}</span><h3>Verified against uploaded PDF</h3></div>
                  <span className="rd-impact-status evidence_found">✓ Found word for word</span>
                </header>
                <blockquote>“{citation.quote}”</blockquote>
                <small>{citation.supports}</small>
              </article>
            ))}
          </div>
          <Suspense fallback={<div className="rd-chart-loading">Loading analytics charts…</div>}>
            <RegulatoryAnalyticsCharts
              citations={analysis.result.citations}
              actions={analysis.result.key_actions}
              inputTokens={analysis.run.input_tokens}
              outputTokens={analysis.run.output_tokens}
            />
          </Suspense>

          <div className="rd-model-run">
            <span>{analysis.run.provider === "ollama" ? "Local run" : "Live run"} · {analysis.run.provider} / {analysis.run.model}</span>
            <span>{analysis.run.input_tokens} input · {analysis.run.output_tokens} output tokens</span>
            <span>{analysis.run.latency_ms.toLocaleString()} ms</span>
            <span>{analysis.run.cost_usd == null ? "Cost not reported" : analysis.run.provider === "ollama" ? "$0.000000 (local)" : "$" + analysis.run.cost_usd.toFixed(6)}</span>
          </div>
        </section>
      )}

      {/* Steps 3-6: Client Policy Impact Mapping, Persistent Human Approval & Local Action Export */}
      {!needsLogin && tenantId && (
        <section className="rd-impact-section" aria-label="Steps 3 to 6 client policy impact and human approval">
          <div className="rd-hero-input-head">
            <div>
              <span className="rd-kicker">STEPS 3–6 · CLIENT POLICY MAPPING, HUMAN APPROVAL &amp; LOCAL EXPORT</span>
              <h2>Map Regulatory Changes to Client Policy {selectedPolicyId === "sample" && <span className="rd-sample-pill">SAMPLE</span>}</h2>
            </div>
            <button className="btn sm" type="button" onClick={exportApprovedMarkdown} disabled={approvedCount === 0}>
              Export Approved Actions ({approvedCount})
            </button>
          </div>

          <div className="rd-profile-grid">
            <label style={{ gridColumn: "span 2" }}>
              Client Policy Source
              <select value={selectedPolicyId} onChange={(e) => setSelectedPolicyId(e.target.value)}>
                {policies.map((pol) => (
                  <option key={pol.id} value={pol.id}>
                    {pol.is_sample ? "[SAMPLE] " : ""}{pol.title} ({pol.filename})
                  </option>
                ))}
                <option value="custom">Paste custom client policy text…</option>
              </select>
            </label>
            <div style={{ gridColumn: "span 2", display: "flex", alignItems: "flex-end", gap: 10 }}>
              <button className="btn primary" type="button" disabled={impactBusy} onClick={runPolicyImpact}>
                {impactBusy ? "Mapping & verifying quotes…" : "Run Policy Impact Mapping (Steps 3–5)"}
              </button>
            </div>
          </div>

          {selectedPolicyId === "custom" && (
            <div className="rd-edit-box">
              <textarea
                rows={5}
                value={customPolicyText}
                onChange={(e) => setCustomPolicyText(e.target.value)}
                placeholder="Paste client policy sections here…"
              />
            </div>
          )}

          {impactError && <div className="rd-ai-error" role="alert">{impactError}</div>}
          {exportNotice && <div className="rd-checker-bar" role="status">{exportNotice}</div>}

          {impactSummary && (
            <div className="rd-result-grid" style={{ marginTop: 14 }}>
              <article className="rd-result-card">
                <span className="rd-kicker">
                  IMPACT SUMMARY · {impactSummary.provider.toUpperCase()} ({impactSummary.model}) · <span className="rd-draft-pill">DRAFT</span>{" "}
                  {impactSummary.is_sample && <span className="rd-sample-pill">SAMPLE</span>}
                </span>
                <p>{impactSummary.summary}</p>
                <small>Quote verification rate: {(impactSummary.verify_rate * 100).toFixed(1)}%</small>
              </article>
              <article className="rd-result-card rd-bangla-card">
                <span className="rd-kicker">BANGLA ACTION PLAN · <span className="rd-draft-pill">DRAFT</span></span>
                <p lang="bn">{impactSummary.bangla_summary}</p>
              </article>
            </div>
          )}

          {findings.length > 0 && (
            <>
              <Suspense fallback={<div className="rd-chart-loading">Loading impact charts…</div>}>
                <RegulatoryImpactCharts changes={findings} />
              </Suspense>
              <div className="rd-filter-bar" aria-label="Filter regulatory findings">
                <select aria-label="Filter by review state" value={filterReview} onChange={(e) => setFilterReview(e.target.value)}>
                  <option value="all">All states ({findings.length})</option>
                  <option value="draft">Draft</option>
                  <option value="approved">Approved / Edited ({approvedCount})</option>
                  <option value="rejected">Rejected</option>
                </select>
                <select aria-label="Filter by impact status" value={filterImpact} onChange={(e) => setFilterImpact(e.target.value)}>
                  <option value="all">All impact statuses</option>
                  <option value="conflict">Conflict</option>
                  <option value="evidence_missing">Evidence missing</option>
                  <option value="needs_human_review">Needs human review</option>
                  <option value="evidence_found">Evidence found</option>
                </select>
                <input
                  aria-label="Search findings"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Search section ID or text…"
                />
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                  <input type="checkbox" checked={filterSampleOnly} onChange={(e) => setFilterSampleOnly(e.target.checked)} />
                  SAMPLE only
                </label>
                <small style={{ marginLeft: "auto" }}>Showing {filteredFindings.length} of {findings.length}</small>
              </div>
              <div className="rd-change-list">
                {filteredFindings.map((finding) => {
                const isApproved = finding.review_state === "approved" || finding.review_state === "edited";
                const isEditing = editingId === finding.id;
                const isRejecting = rejectingId === finding.id;
                return (
                  <article className="rd-change-card" key={finding.id}>
                    <header>
                      <div>
                        <span className="rd-kicker">
                          {finding.old_id || "—"} → {finding.new_id || finding.row_id} · {finding.change_type.toUpperCase()} ·{" "}
                          {finding.review_state === "draft" ? <span className="rd-draft-pill">DRAFT</span> : <b>{finding.review_state.toUpperCase()}</b>}{" "}
                          {finding.is_sample && <span className="rd-sample-pill">SAMPLE</span>}
                        </span>
                        <h3>{finding.policy_label || "Client Policy Finding"}</h3>
                      </div>
                      <span className={"rd-impact-status " + finding.impact_status}>
                        {IMPACT_LABELS[finding.impact_status] || finding.impact_status} ({Math.round(finding.confidence * 100)}%)
                      </span>
                    </header>

                    <div className="rd-change-rationale">
                      <p>{finding.rationale}</p>
                      {finding.verification_note && <small>{finding.verification_note}</small>}
                      {finding.regulation_quote && (
                        <blockquote>
                          “{finding.regulation_quote}” <small>· Regulation quote · ✓ Found word for word</small>
                        </blockquote>
                      )}
                      {finding.policy_quote && (
                        <blockquote>
                          “{finding.policy_quote}” <small>· Client policy p. {finding.policy_quote_page || 1} · ✓ Found word for word</small>
                        </blockquote>
                      )}
                    </div>

                    <div className="rd-fix-grid">
                      <section>
                        <span className="rd-kicker">POLICY UPDATE · {isApproved ? "APPROVED" : "DRAFT"}</span>
                        <p>{finding.draft_policy_update}</p>
                      </section>
                      <section>
                        <span className="rd-kicker">TECHNICAL REMEDIATION TASK · {isApproved ? "APPROVED" : "DRAFT"}</span>
                        <p>{finding.remediation_task}</p>
                      </section>
                    </div>

                    {isEditing && (
                      <div className="rd-edit-box">
                        <label>
                          Edit policy update
                          <textarea rows={3} value={editPolicyText} onChange={(e) => setEditPolicyText(e.target.value)} />
                        </label>
                        <label>
                          Edit remediation task
                          <textarea rows={2} value={editTaskText} onChange={(e) => setEditTaskText(e.target.value)} />
                        </label>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button className="btn primary sm" type="button" disabled={actionBusyId === finding.id} onClick={() => submitDecision(finding, "edit")}>
                            Save edited draft
                          </button>
                          <button className="btn sm" type="button" onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      </div>
                    )}

                    {isRejecting && (
                      <div className="rd-edit-box">
                        <label>
                          Rejection comment (required — triggers Step 4 re-drafting)
                          <input value={rejectComment} onChange={(e) => setRejectComment(e.target.value)} placeholder="Explain what the model should revise…" />
                        </label>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button className="btn danger sm" type="button" disabled={!rejectComment.trim() || actionBusyId === finding.id} onClick={() => submitDecision(finding, "reject")}>
                            Confirm Reject &amp; Re-draft
                          </button>
                          <button className="btn sm" type="button" onClick={() => { setRejectingId(null); setRejectComment(""); }}>Cancel</button>
                        </div>
                      </div>
                    )}

                    {/* Fixed left-to-right review order per design.md: Approve (primary) · Edit (secondary) · Reject (danger) */}
                    <div className="rd-review-actions">
                      <button className="btn primary sm" type="button" disabled={actionBusyId === finding.id} onClick={() => submitDecision(finding, "approve")}>
                        Approve
                      </button>
                      <button
                        className="btn sm"
                        type="button"
                        disabled={actionBusyId === finding.id}
                        onClick={() => {
                          setEditingId(finding.id);
                          setEditPolicyText(finding.draft_policy_update);
                          setEditTaskText(finding.remediation_task);
                          setRejectingId(null);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn danger sm"
                        type="button"
                        disabled={actionBusyId === finding.id}
                        onClick={() => {
                          setRejectingId(finding.id);
                          setEditingId(null);
                        }}
                      >
                        Reject
                      </button>
                    </div>
                    {finding.revision_history && finding.revision_history.length > 0 && (
                      <details className="rd-revision-list">
                        <summary>Revision history ({finding.revision_history.length})</summary>
                        {finding.revision_history.map((rev, idx) => (
                          <div key={idx} style={{ marginTop: 4 }}>
                            <b>v{rev.version} · {rev.action}</b> ({rev.timestamp.slice(0, 19).replace("T", " ")}) — {rev.comment || "Updated"}
                          </div>
                        ))}
                      </details>
                    )}
                  </article>
                );
              })}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
