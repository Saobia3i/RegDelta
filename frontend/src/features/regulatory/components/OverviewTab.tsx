import { lazy, Suspense } from "react";
import { Banner, Button, Card, EmptyState, Skeleton } from "../../../components";
import { countApproved, formatTimestamp } from "../helpers";
import type { FindingRecord, FrameworkComparison, ImpactSummary, LastRun } from "../types";

const OverviewCharts = lazy(() => import("./OverviewCharts"));

interface OverviewTabProps {
  needsLogin: boolean;
  tenantReady: boolean;
  findings: FindingRecord[];
  findingsLoading: boolean;
  findingsError: string | null;
  comparison: FrameworkComparison | null;
  impactSummary: ImpactSummary | null;
  lastRun: LastRun | null;
  onNavigate: (tab: string) => void;
  onReloadFindings: () => void;
}

function Tile({
  label,
  value,
  hint,
  loading,
}: {
  label: string;
  value: string;
  hint?: string;
  loading?: boolean;
}) {
  return (
    <div className="rd-overview-tile" aria-busy={loading || undefined}>
      <small>{label}</small>
      <b>{loading ? "…" : value}</b>
      {hint && <em>{hint}</em>}
    </div>
  );
}

export function OverviewTab({
  needsLogin,
  tenantReady,
  findings,
  findingsLoading,
  findingsError,
  comparison,
  impactSummary,
  lastRun,
  onNavigate,
  onReloadFindings,
}: OverviewTabProps) {
  const ready = tenantReady && !needsLogin;
  const draftCount = findings.filter((finding) => finding.review_state === "draft").length;
  const rejectedCount = findings.filter((finding) => finding.review_state === "rejected").length;
  const verifyRate =
    impactSummary?.verify_rate == null
      ? "—"
      : `${(impactSummary.verify_rate * 100).toFixed(1)}%`;
  const unclear = comparison ? String(comparison.metrics.unclear_count) : "—";

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {needsLogin && (
        <Banner tone="warning" title="Sign in required">
          Sign in to load workspace findings and run regulatory analysis.
        </Banner>
      )}
      {!needsLogin && !tenantReady && (
        <Banner tone="warning" title="No workspace access">
          This account has no workspace with the <code className="mono">ai.run</code> permission.
        </Banner>
      )}
      {findingsError && (
        <Banner
          tone="warning"
          title="Findings could not be loaded"
          action={
            <Button size="sm" variant="secondary" onClick={onReloadFindings}>
              Retry
            </Button>
          }
        >
          {findingsError}
        </Banner>
      )}

      <div className="rd-overview-tiles">
        <Tile
          label="Findings total"
          value={ready ? String(findings.length) : "—"}
          hint={ready ? "Workspace findings endpoint" : undefined}
          loading={ready && findingsLoading}
        />
        <Tile
          label="Awaiting review"
          value={ready ? String(draftCount) : "—"}
          hint={ready ? "Review state: draft" : undefined}
          loading={ready && findingsLoading}
        />
        <Tile
          label="Approved or edited"
          value={ready ? String(countApproved(findings)) : "—"}
          hint={ready ? "Includes edited drafts" : undefined}
          loading={ready && findingsLoading}
        />
        <Tile
          label="Rejected"
          value={ready ? String(rejectedCount) : "—"}
          hint={ready ? "Returned for revision" : undefined}
          loading={ready && findingsLoading}
        />
        <Tile
          label="Quote verify rate"
          value={verifyRate}
          hint={impactSummary ? "Last impact run · this session" : "No impact run in this session"}
        />
        <Tile
          label="Unclear changes"
          value={unclear}
          hint={comparison ? "Last comparison · this session" : "No comparison in this session"}
        />
      </div>

      <Card
        title="Last AI run · this session"
        actions={
          <Button size="sm" variant="ghost" onClick={() => onNavigate("summary")}>
            Open Summary
          </Button>
        }
      >
        {lastRun ? (
          <div className="rd-run-grid">
            <div>
              <small>Run type</small>
              <b>{lastRun.kind === "analysis" ? "Document analysis" : "Policy impact mapping"}</b>
            </div>
            <div>
              <small>Provider</small>
              <b>{lastRun.provider}</b>
            </div>
            <div>
              <small>Model</small>
              <b>{lastRun.model}</b>
            </div>
            <div>
              <small>Tokens</small>
              <b>
                {lastRun.inputTokens.toLocaleString()} in ·{" "}
                {lastRun.outputTokens.toLocaleString()} out
              </b>
            </div>
            <div>
              <small>Cost</small>
              <b>{lastRun.costUsd == null ? "Not reported" : `$${lastRun.costUsd.toFixed(6)}`}</b>
            </div>
            <div>
              <small>Latency</small>
              <b>{lastRun.latencyMs.toLocaleString()} ms</b>
            </div>
            <div>
              <small>Completed</small>
              <b>{formatTimestamp(new Date(lastRun.at).toISOString())}</b>
            </div>
          </div>
        ) : (
          <EmptyState
            message="No AI model response has been recorded in this session yet."
            actionLabel="Go to Summary"
            onAction={() => onNavigate("summary")}
          />
        )}
      </Card>

      <Suspense fallback={<Skeleton lines={4} />}>
        <OverviewCharts comparison={comparison} findings={findings} onNavigate={onNavigate} />
      </Suspense>
    </div>
  );
}
