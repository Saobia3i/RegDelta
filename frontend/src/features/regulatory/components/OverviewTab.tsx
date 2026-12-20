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
  runs: LastRun[];
  analysisQuality?: { verified_quotes: number; total_quotes: number; quote_verify_rate: number } | null;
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

function runTaskLabel(kind: LastRun["kind"]): string {
  return kind === "analysis" ? "Document analysis" : "Policy impact mapping";
}

export function OverviewTab({
  needsLogin,
  tenantReady,
  findings,
  findingsLoading,
  findingsError,
  comparison,
  impactSummary,
  runs,
  analysisQuality,
  onNavigate,
  onReloadFindings,
}: OverviewTabProps) {
  const ready = tenantReady && !needsLogin;
  const draftCount = findings.filter((finding) => finding.review_state === "draft").length;
  const totalChanges = comparison?.changes.length ?? null;
  const rewordedCount = comparison?.changes.filter((c) => c.change_type.toLowerCase() === "reworded").length ?? 0;
  const verifyText = analysisQuality && analysisQuality.total_quotes > 0
    ? `${analysisQuality.verified_quotes}/${analysisQuality.total_quotes}`
    : impactSummary?.verify_rate == null
      ? "—"
      : `${(impactSummary.verify_rate * 100).toFixed(1)}%`;
  const verifyHint = analysisQuality && analysisQuality.total_quotes > 0
    ? "Source: last analysis quality checks (this session)"
    : impactSummary?.verify_rate != null
      ? "Source: last impact run (this session)"
      : "No verification data in this session";
  const unclear = comparison ? String(comparison.metrics.unclear_count) : "—";
  const findingsCapNote = findings.length === 100 ? "Showing the first 100 findings." : undefined;
  const visibleRuns = runs.slice(0, 20);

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

      <div className="rd-kpi-row" aria-label="Overview key performance indicators">
        <Tile
          label="Changes found"
          value={totalChanges == null ? "—" : String(totalChanges)}
          hint={comparison ? `Last comparison (this session). Includes reworded; ${rewordedCount} reworded counted separately as “No action”.` : "No comparison in this session"}
          loading={false}
        />
        <Tile
          label="Unclear"
          value={unclear}
          hint={comparison ? "Source: comparison.metrics.unclear_count (last comparison)" : "No comparison in this session"}
        />
        <Tile
          label="Awaiting review"
          value={ready ? String(draftCount) : "—"}
          hint={ready ? `Source: findings review_state=draft${findingsCapNote ? `. ${findingsCapNote}` : ""}` : undefined}
          loading={ready && findingsLoading}
        />
        <Tile
          label="Approved or edited"
          value={ready ? String(countApproved(findings)) : "—"}
          hint={ready ? `Source: findings review_state approved/edited${findingsCapNote ? `. ${findingsCapNote}` : ""}` : undefined}
          loading={ready && findingsLoading}
        />
        <Tile
          label="Citation verify rate"
          value={verifyText}
          hint={verifyHint}
        />
      </div>
      {findingsCapNote && <p className="rd-note-inline">{findingsCapNote}</p>}

      <Suspense fallback={<Skeleton lines={6} />}>
        <OverviewCharts
          comparison={comparison}
          findings={findings}
          analysisQuality={analysisQuality ?? null}
          onNavigate={onNavigate}
        />
      </Suspense>

      <Card title="This session" actions={<Button size="sm" variant="ghost" onClick={() => onNavigate("summary")}>Open Summary</Button>}>
        <p className="rd-card-note">Run metadata only (time, task, provider, model, tokens, cost, latency, request ID, mock flag). Stored in memory for this session; newest 20. Mock runs are tagged and left out of headline numbers.</p>
        {visibleRuns.length ? (
          <div className="rd-table-wrap">
            <table className="rd-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Task</th>
                  <th>Provider</th>
                  <th>Model</th>
                  <th>Tokens in</th>
                  <th>Tokens out</th>
                  <th>Cost</th>
                  <th>Latency</th>
                  <th>Request ID</th>
                </tr>
              </thead>
              <tbody>
                {visibleRuns.map((run, i) => (
                  <tr key={`${run.at}-${i}`}>
                    <td>{formatTimestamp(new Date(run.at).toISOString())}</td>
                    <td>{runTaskLabel(run.kind)}{run.mock ? " · MOCK" : ""}</td>
                    <td>{run.provider}{run.mock ? " (MOCK)" : ""}</td>
                    <td><span className="mono">{run.model}</span></td>
                    <td>{run.inputTokens.toLocaleString()}</td>
                    <td>{run.outputTokens.toLocaleString()}</td>
                    <td>{run.costUsd == null ? "Not reported" : `$${run.costUsd.toFixed(6)}`}</td>
                    <td>{run.latencyMs.toLocaleString()} ms</td>
                    <td><span className="mono">{run.requestId || "—"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState message="No AI model response has been recorded in this session yet." actionLabel="Go to Summary" onAction={() => onNavigate("summary")} />
        )}
      </Card>
    </div>
  );
}
