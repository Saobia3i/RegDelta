import { lazy, Suspense } from "react";
import { Badge, Banner, QuoteBlock } from "../../../components";
import type { Citation, DocumentResult, ItemEvidence } from "../types";
import { AnalysisRunRecord } from "./AnalysisRunRecord";
import { QualityChecksPanel } from "./QualityChecksPanel";

const RegulatoryAnalyticsCharts = lazy(() => import("../../../pages/RegulatoryAnalyticsCharts"));

function EvidenceStatus({ evidence, citations }: { evidence: ItemEvidence; citations: Citation[] }) {
  const pages = [...new Set(citations.filter((c) => evidence.citation_ids.includes(c.id)).map((c) => c.page))].sort((a, b) => a - b);
  return (
    <p className="rd-chart-note" style={{ marginTop: 8 }}>
      {evidence.needs_human_review && (
        <>
          <strong className="rd-impact-status needs_human_review">Needs review</strong>{" "}
          {evidence.unverified_pages.length
            ? `Could not verify a quote on ${evidence.unverified_pages.length === 1 ? "page" : "pages"} ${evidence.unverified_pages.join(", ")}.`
            : "One or more source references could not be verified."}{" "}
        </>
      )}
      {pages.length > 0 && `Verified quote${pages.length === 1 ? " on page" : "s on pages"} ${pages.join(", ")}.`}
      {!evidence.needs_human_review && pages.length === 0 && "No verified citation was linked to this item."}
    </p>
  );
}

export function AnalysisResult({ analysis }: { analysis: DocumentResult }) {
  const result = analysis.result;
  const hasUnverifiedItems =
    result.summary_evidence.needs_human_review || result.key_actions.some((action) => action.needs_human_review);

  return (
    <section className="rd-ai-result" aria-live="polite">
      <div className="rd-ai-result-head">
        <div>
          <span className="rd-kicker">
            OUTPUT -{" "}
            {analysis.run.provider === "ollama"
              ? "LOCAL OLLAMA"
              : analysis.run.provider.toUpperCase()}{" "}
            ({analysis.run.model})
          </span>
          <h2>
            Document summary and action plan <Badge kind="DRAFT" />
          </h2>
        </div>
        <span
          className={
            "rd-impact-status " +
            (result.needs_human_review ? "needs_human_review" : "evidence_found")
          }
        >
          {result.needs_human_review ? "Needs human review" : "Draft ready for review"}
        </span>
      </div>

      {analysis.quality_checks && <QualityChecksPanel checks={analysis.quality_checks} />}

      {result.summary ? (
        <div className="rd-result-grid">
          <article className="rd-result-card">
            <span className="rd-kicker">
              English summary - <Badge kind="DRAFT" />
            </span>
            <p style={{ whiteSpace: "pre-line" }} dir="auto">
              {result.summary}
            </p>
          </article>
          <article className="rd-result-card rd-bangla-card">
            <span className="rd-kicker">
              Bangla action summary - <Badge kind="DRAFT" />
            </span>
            <p lang="bn" dir="auto" style={{ whiteSpace: "pre-line" }}>
              {result.bangla_summary}
            </p>
            <small>Bangla reviewer approval is required before client use.</small>
          </article>
        </div>
      ) : (
        <p>The English and Bangla summaries were withheld because their evidence could not be verified.</p>
      )}
      <EvidenceStatus evidence={result.summary_evidence} citations={result.citations} />

      {hasUnverifiedItems && (
        <Banner tone="warning" title="Some items need review">
          One or more draft items could not be fully verified against the uploaded document. Review the flagged items before use.
        </Banner>
      )}

      {result.draft_policy_update && (
        <article className="rd-result-card" style={{ marginTop: 12 }}>
          <span className="rd-kicker">
            Profile-tailored policy amendment - <Badge kind="DRAFT" />
          </span>
          <p style={{ whiteSpace: "pre-line" }} dir="auto">
            {result.draft_policy_update}
          </p>
        </article>
      )}

      <div className="rd-fix-grid" style={{ marginTop: 12 }}>
        {result.key_actions.map((action, index) => (
          <section key={`${action.action}-${index}`}>
            <span className="rd-kicker">Draft action {index + 1}</span>
            <p dir="auto">{action.action}</p>
            <small>Suggested owner: {action.owner_suggestion}</small>
            <EvidenceStatus evidence={action} citations={result.citations} />
          </section>
        ))}
      </div>

      <section className="rd-citations-card" aria-label="Verified source citations">
        <header className="rd-citations-head">
          <div>
            <span className="rd-kicker">Source citations</span>
            <h3>Verified against the PDF</h3>
          </div>
          <span className="rd-status-chip rd-status-chip--found">
            {result.citations.length} verified quote{result.citations.length === 1 ? "" : "s"}
          </span>
        </header>
        {result.citations.map((citation, index) => (
          <div className="rd-citation-item" key={citation.id || `${citation.page}-${index}`}>
            <QuoteBlock
              quote={citation.quote}
              documentName={analysis.source.file_name}
              version={analysis.source.source_label}
              page={citation.page}
              verified
            />
            <p className="rd-citation-support" dir="auto">
              {citation.supports}
            </p>
          </div>
        ))}
        <small className="muted">
          Every citation shown here passed the code-only exact-quote check against the uploaded pages. Items whose evidence could not be verified are flagged for human review.
        </small>
      </section>

      <Suspense fallback={<div className="rd-chart-loading">Loading analytics charts...</div>}>
        <RegulatoryAnalyticsCharts
          citations={result.citations}
          actions={result.key_actions}
          inputTokens={analysis.run.input_tokens}
          outputTokens={analysis.run.output_tokens}
        />
      </Suspense>

      <AnalysisRunRecord run={analysis.run} />
    </section>
  );
}
