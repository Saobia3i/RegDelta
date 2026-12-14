import { Banner, Button, Card, EmptyState } from "../../../components";
import type { DocumentResult, FrameworkComparison } from "../types";
import { AnalysisErrorPanel } from "./AnalysisErrorPanel";
import { AnalysisResult } from "./AnalysisResult";

interface SummaryTabProps {
  file: File | null;
  comparison: FrameworkComparison | null;
  tenantReady: boolean;
  needsLogin: boolean;
  analysis: DocumentResult | null;
  analysisBusy: boolean;
  analysisError: string | null;
  onAnalyze: () => void;
  onNavigate: (tab: string) => void;
}

export function SummaryTab({
  file,
  comparison,
  tenantReady,
  needsLogin,
  analysis,
  analysisBusy,
  analysisError,
  onAnalyze,
  onNavigate,
}: SummaryTabProps) {
  const canRun = !!file && tenantReady && !analysisBusy;
  const contextNote = comparison
    ? `${comparison.changes.length} changes and ${comparison.metrics.unclear_count} unclear matches will be sent as comparison_context.`
    : "No Compare result in this session; the server will parse the uploaded document for comparison context.";

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div className="rd-hero-input-head">
        <div>
          <span className="rd-kicker">Steps 3–5 · AI summary, policy draft and action plan</span>
          <h2>Generate a DRAFT summary and action plan</h2>
        </div>
        <Button
          variant="primary"
          loading={analysisBusy}
          disabled={!canRun}
          onClick={onAnalyze}
        >
          Generate AI summary and action plan
        </Button>
      </div>

      {needsLogin && (
        <Banner tone="warning" title="Sign in required">
          The analysis endpoint is authenticated and tenant-scoped.
        </Banner>
      )}

      {!file && (
        <Card>
          <EmptyState
            message="Choose a regulatory document in Compare before generating an AI summary."
            actionLabel="Go to Compare"
            onAction={() => onNavigate("compare")}
          />
        </Card>
      )}

      {file && (
        <Banner tone="info" title="Selected document">
          <b>{file.name}</b> · {(file.size / 1024).toFixed(1)} KB. {contextNote} Analysis runs only
          when you press the button above.
        </Banner>
      )}

      {analysisBusy && (
        <Banner tone="info" title="Analyzing">
          Reading the document, drafting policy text, and verifying every quoted source passage in
          code.
        </Banner>
      )}

      {analysisError && (
        <AnalysisErrorPanel
          message={analysisError}
          canRetry={canRun}
          onRetry={onAnalyze}
          onOpenSettings={() => onNavigate("policy")}
        />
      )}

      {analysis ? (
        <AnalysisResult analysis={analysis} />
      ) : (
        file &&
        !analysisBusy &&
        !analysisError && (
          <Banner tone="info" title="No AI result yet">
            Press Generate AI summary and action plan to create a DRAFT English summary, Bangla
            action summary, policy amendment, technical fix tasks, and verified citations.
          </Banner>
        )
      )}
    </div>
  );
}
