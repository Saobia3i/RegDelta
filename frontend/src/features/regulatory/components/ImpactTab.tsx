import { lazy, Suspense, useMemo, useState } from "react";
import { Banner, Button, Card, EmptyState } from "../../../components";
import { explainApiError } from "../errorCopy";
import { buildApprovedMarkdown, countApproved, filterFindings, isApproved } from "../helpers";
import type {
  ClientProfile,
  FindingFilters,
  FindingRecord,
  ImpactStatus,
  ImpactSummary,
  ProviderChoice,
  ProvidersPayload,
} from "../types";
import { FindingsToolbar } from "./FindingsToolbar";
import { ImpactMatrix } from "./ImpactMatrix";
import { ImpactRunPanel } from "./ImpactRunPanel";
import { ImpactSummaryCards } from "./ImpactSummaryCards";
import { ImpactTable } from "./ImpactTable";

const ImpactCharts = lazy(() => import("./ImpactCharts"));

const EMPTY_FILTERS: FindingFilters = {
  review: "all",
  impact: "all",
  changeType: "all",
  sampleOnly: false,
  query: "",
};

const FINDINGS_CAP = 100;

interface ImpactTabProps {
  tenantReady: boolean;
  needsLogin: boolean;
  policyLabel: string;
  isSample: boolean;
  profile: ClientProfile;
  provider: ProviderChoice;
  catalog: ProvidersPayload | null;
  impactBusy: boolean;
  onRunImpact: () => void;
  impactError: string | null;
  impactSummary: ImpactSummary | null;
  findings: FindingRecord[];
  findingsLoading: boolean;
  findingsError: string | null;
  selectedFindingId: string | null;
  onSelectFinding: (finding: FindingRecord) => void;
  onReloadFindings: () => void;
  onNavigate: (tab: string) => void;
}

export function ImpactTab({
  tenantReady,
  needsLogin,
  policyLabel,
  isSample,
  profile,
  provider,
  catalog,
  impactBusy,
  onRunImpact,
  impactError,
  impactSummary,
  findings,
  findingsLoading,
  findingsError,
  selectedFindingId,
  onSelectFinding,
  onReloadFindings,
  onNavigate,
}: ImpactTabProps) {
  const [filters, setFilters] = useState<FindingFilters>(EMPTY_FILTERS);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const approvedCount = countApproved(findings);
  const shownFindings = useMemo(() => filterFindings(findings, filters), [findings, filters]);
  const changeTypes = useMemo(
    () => [...new Set(findings.map((finding) => finding.change_type.toLowerCase()))],
    [findings]
  );

  function updateFilters(patch: Partial<FindingFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function filterCell(changeType: string, impact: ImpactStatus) {
    setFilters((current) => ({ ...current, changeType, impact }));
  }

  function exportApprovedMarkdown() {
    const approved = findings.filter(isApproved);
    if (!approved.length) {
      setExportNotice("Approve at least one finding in Review before exporting action items.");
      return;
    }
    const blob = new Blob([buildApprovedMarkdown(findings)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "regdelta-approved-actions.md";
    anchor.click();
    URL.revokeObjectURL(url);
    setExportNotice(
      `Exported ${approved.length} approved action item(s) to regdelta-approved-actions.md.`
    );
  }

  const errorCopy = impactError ? explainApiError(impactError) : null;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div className="rd-hero-input-head">
        <div>
          <span className="rd-kicker">Steps 3–5 · Map changes to policy · Step 6 · Review</span>
          <h2>Map regulatory changes to client policy</h2>
        </div>
      </div>

      {needsLogin && (
        <Banner tone="warning" title="Sign in required">
          The impact and findings endpoints are authenticated and tenant-scoped.
        </Banner>
      )}
      {!needsLogin && !tenantReady && (
        <Banner tone="warning" title="Workspace required">
          This account has no workspace with the <code className="mono">ai.run</code> permission.
        </Banner>
      )}

      <ImpactRunPanel
        tenantReady={tenantReady}
        policyLabel={policyLabel}
        isSample={isSample}
        profile={profile}
        provider={provider}
        catalog={catalog}
        impactSummary={impactSummary}
        findings={findings}
        impactBusy={impactBusy}
        onRunImpact={onRunImpact}
        onNavigate={onNavigate}
      />

      {errorCopy && (
        <Banner tone="unsupported" title={errorCopy.title}>
          {errorCopy.meaning} <b>Next step:</b> {errorCopy.nextStep}{" "}
          <span className="muted">Server detail: {errorCopy.detail}</span>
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

      {impactSummary && <ImpactSummaryCards summary={impactSummary} />}

      {findings.length > 0 && (
        <Suspense fallback={<div className="rd-chart-loading">Loading impact charts…</div>}>
          <ImpactCharts findings={findings} />
        </Suspense>
      )}

      {findings.length > 0 && (
        <ImpactMatrix
          findings={findings}
          filters={filters}
          onFilter={filterCell}
          onClear={() => setFilters((current) => ({ ...current, changeType: "all", impact: "all" }))}
        />
      )}

      <Card
        title="Mapped findings"
        actions={
          <Button size="sm" onClick={exportApprovedMarkdown} disabled={approvedCount === 0}>
            Export approved actions ({approvedCount})
          </Button>
        }
      >
        {exportNotice && (
          <Banner tone="info" title="Export">
            {exportNotice}
          </Banner>
        )}

        {findings.length ? (
          <>
            <FindingsToolbar
              findingsCount={findings.length}
              shownCount={shownFindings.length}
              approvedCount={approvedCount}
              filters={filters}
              changeTypes={changeTypes}
              onChange={updateFilters}
            />
            <div className="rd-impact-table-wrap">
              <ImpactTable
                findings={shownFindings}
                selectedId={selectedFindingId}
                onSelect={onSelectFinding}
                onClearFilters={() => setFilters(EMPTY_FILTERS)}
              />
            </div>
            {findings.length >= FINDINGS_CAP && (
              <Banner tone="info" title="List capped at 100 findings">
                The findings endpoint returns the newest {FINDINGS_CAP} findings. Older findings are
                not shown here.
              </Banner>
            )}
            <p className="muted rd-impact-table-hint">
              Select a row to open it in the Review tab. Drafts stay DRAFT until a human with{" "}
              <code className="mono">ai.review</code> decides.
            </p>
          </>
        ) : (
          <EmptyState
            message={
              findingsLoading
                ? "Loading findings for this workspace…"
                : impactBusy
                  ? "Impact mapping is running. Findings appear when the request completes."
                  : "No mapped findings exist yet. Choose a client policy, then run impact mapping."
            }
            actionLabel={impactBusy || findingsLoading ? undefined : "Go to Client policy"}
            onAction={impactBusy || findingsLoading ? undefined : () => onNavigate("policy")}
          />
        )}
      </Card>
    </div>
  );
}
