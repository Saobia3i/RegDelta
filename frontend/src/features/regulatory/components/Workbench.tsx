import { useState } from "react";
import { Banner, PageHeader, Select, Tabs } from "../../../components";
import { can, go, useMe } from "../../../ui";
import { countApproved } from "../helpers";
import { useDecision } from "../hooks/useDecision";
import { useFindings } from "../hooks/useFindings";
import { usePolicies } from "../hooks/usePolicies";
import { useProfile } from "../hooks/useProfile";
import { useProviders } from "../hooks/useProviders";
import { useRegulatoryActions } from "../hooks/useRegulatoryActions";
import { useWatchSources } from "../hooks/useWatchSources";
import { useRegulatory } from "../state/RegulatoryProvider";
import type { ClientProfile } from "../types";
import { ClientPolicyTab } from "./ClientPolicyTab";
import { CompareTab } from "./CompareTab";
import { ImpactTab } from "./ImpactTab";
import { OverviewTab } from "./OverviewTab";
import { ReviewTab } from "./ReviewTab";
import { SevenStepTracker } from "./SevenStepTracker";
import { SourcesTab } from "./SourcesTab";
import { SummaryTab } from "./SummaryTab";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "sources", label: "Sources" },
  { id: "compare", label: "Compare" },
  { id: "policy", label: "Client policy" },
  { id: "impact", label: "Impact" },
  { id: "review", label: "Review" },
  { id: "summary", label: "Summary" },
];

export function Workbench() {
  const me = useMe();
  const { state, dispatch, tenants, needsLogin } = useRegulatory();
  const providers = useProviders();
  const watch = useWatchSources(state.tenantId);
  const policies = usePolicies(state.tenantId);
  const profile = useProfile(state.tenantId);
  const findings = useFindings(state.tenantId);
  const decision = useDecision();
  const actions = useRegulatoryActions();

  const [tab, setTab] = useState("overview");
  const [customPolicyText, setCustomPolicyText] = useState("");

  const tenantReady = !needsLogin && !!state.tenantId;
  const activeTenant = tenants.find((tenant) => tenant.tenant_id === state.tenantId);
  const approvedCount = countApproved(state.findings);
  const selectedPolicy = policies.policies.find((policy) => policy.id === state.selectedPolicyId);
  const policyLabel =
    state.selectedPolicyId === "custom"
      ? "Custom pasted policy"
      : selectedPolicy?.title || "SAMPLE Client Access Policy";
  const isSample = state.selectedPolicyId === "custom" ? false : !!selectedPolicy?.is_sample;
  const canReview = !!state.tenantId && can(me, state.tenantId, "ai.review");
  const reviewerName = me.name || me.email;

  function openFindingInReview(finding: { id: string }) {
    dispatch({ type: "selectFinding", findingId: finding.id });
    setTab("review");
  }

  function chooseFile(file: File | null) {
    dispatch({ type: "file", file });
    dispatch({ type: "comparison", comparison: null });
    dispatch({ type: "analysis", analysis: null });
    dispatch({ type: "error", key: "comparison", value: null });
    dispatch({ type: "error", key: "analysis", value: null });
  }

  function changeProfileField(field: keyof ClientProfile, value: string) {
    profile.setField(field, value);
  }

  return (
    <div className="regdelta-workbench">
      <PageHeader
        kicker="RegDelta · Detect · Verify · Comply"
        title="Regulatory workspace"
        subtitle={
          activeTenant
            ? `Workspace: ${activeTenant.tenant_name} · results stay in this session while you move between tabs.`
            : "Select a workspace to load findings and run regulatory analysis."
        }
        actions={
          tenants.length > 1 ? (
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="muted">Workspace</span>
              <Select
                value={state.tenantId}
                onChange={(event) => dispatch({ type: "tenant", tenantId: event.target.value })}
                aria-label="Workspace"
              >
                {tenants.map((tenant) => (
                  <option key={tenant.tenant_id} value={tenant.tenant_id}>
                    {tenant.tenant_name}
                  </option>
                ))}
              </Select>
            </label>
          ) : activeTenant ? (
            <span className="rd-chip">{activeTenant.tenant_name}</span>
          ) : undefined
        }
      />

      {needsLogin && (
        <Banner tone="warning" title="Development session only">
          Sign in to use the authenticated regulatory endpoints. The page remains navigable for
          layout review.
        </Banner>
      )}

      <SevenStepTracker
        comparisonDone={!!state.comparison}
        analysis={state.analysis}
        findingsCount={state.findings.length}
        approvedCount={approvedCount}
        hasFile={!!state.file}
        watchedSha={watch.sources[0]?.last_sha256 ?? null}
      />

      <Tabs items={TABS} activeId={tab} onChange={setTab} ariaLabel="Regulatory workspace tabs" />

      <div style={{ marginTop: "var(--space-5)" }}>
        {tab === "overview" && (
          <OverviewTab
            needsLogin={needsLogin}
            tenantReady={tenantReady}
            findings={state.findings}
            findingsLoading={findings.loading}
            findingsError={findings.error}
            comparison={state.comparison}
            impactSummary={state.impactSummary}
            lastRun={state.lastRun}
            runs={state.runs}
            analysisQuality={state.analysis?.quality_checks ?? null}
            onNavigate={setTab}
            onReloadFindings={() => void findings.reload()}
          />
        )}
        {tab === "sources" && (
          <SourcesTab
            tenantReady={tenantReady}
            sources={watch.sources}
            loading={watch.loading}
            error={watch.error}
            busy={watch.busy}
            checkingId={watch.checkingId}
            backgroundId={watch.backgroundId}
            notice={watch.notice}
            onAdd={watch.addSource}
            onCheck={watch.checkSource}
            onRefresh={watch.refresh}
            onClearNotice={watch.clearNotice}
          />
        )}
        {tab === "compare" && (
          <CompareTab
            file={state.file}
            tenantReady={tenantReady}
            needsLogin={needsLogin}
            onSignIn={() => go("/login")}
            onFile={chooseFile}
            onCompare={() => {
              if (state.file) void actions.compare(state.file);
            }}
            comparisonBusy={state.comparisonBusy}
            comparisonError={state.comparisonError}
            comparison={state.comparison}
            resolveUnclear={state.resolveUnclear}
            onResolveUnclear={(value) => dispatch({ type: "resolveUnclear", value })}
            provider={state.provider}
            onProviderChange={(provider) =>
              dispatch({ type: "provider", provider: { provider, model: "" } })
            }
            onModelChange={(model) => dispatch({ type: "provider", provider: { ...state.provider, model } })}
            catalog={providers.catalog}
            catalogError={providers.error}
            catalogLoading={providers.loading}
          />
        )}
        {tab === "policy" && (
          <ClientPolicyTab
            tenantReady={tenantReady}
            needsLogin={needsLogin}
            onSignIn={() => go("/login")}
            comparison={state.comparison}
            onNavigate={setTab}
            profile={state.profile}
            onProfileField={changeProfileField}
            provider={state.provider}
            onProviderChange={(provider) =>
              dispatch({ type: "provider", provider: { provider, model: "" } })
            }
            onModelChange={(model) => dispatch({ type: "provider", provider: { ...state.provider, model } })}
            catalog={providers.catalog}
            catalogError={providers.error}
            catalogLoading={providers.loading}
            onSaveProfile={profile.save}
            savingProfile={profile.saving}
            profileNotice={profile.notice}
            tenantId={state.tenantId}
            policies={policies.policies}
            policiesLoading={policies.loading}
            policiesError={policies.error}
            selectedPolicyId={state.selectedPolicyId}
            onSelectPolicy={(policyId) => dispatch({ type: "policy", policyId })}
            customPolicyText={customPolicyText}
            onCustomPolicyText={setCustomPolicyText}
          />
        )}
        {tab === "impact" && (
          <ImpactTab
            tenantReady={tenantReady}
            needsLogin={needsLogin}
            policyLabel={policyLabel}
            isSample={isSample}
            profile={state.profile}
            provider={state.provider}
            catalog={providers.catalog}
            impactBusy={state.impactBusy}
            onRunImpact={() => void actions.runImpact(customPolicyText)}
            impactError={state.impactError}
            impactSummary={state.impactSummary}
            findings={state.findings}
            findingsLoading={findings.loading}
            findingsError={findings.error}
            selectedFindingId={state.selectedFindingId}
            onSelectFinding={openFindingInReview}
            onReloadFindings={() => void findings.reload()}
            onNavigate={setTab}
          />
        )}
        {tab === "review" && (
          <ReviewTab
            tenantReady={tenantReady}
            needsLogin={needsLogin}
            canReview={canReview}
            reviewerName={reviewerName}
            findings={state.findings}
            findingsLoading={findings.loading}
            findingsError={findings.error}
            selectedFindingId={state.selectedFindingId}
            onSelectFinding={(finding) =>
              dispatch({ type: "selectFinding", findingId: finding.id })
            }
            decisionBusyId={decision.busyId}
            decisionError={decision.error}
            decisionNotice={decision.notice}
            decide={decision.decide}
            onReloadFindings={() => void findings.reload()}
            onNavigate={setTab}
          />
        )}
        {tab === "summary" && (
          <SummaryTab
            file={state.file}
            comparison={state.comparison}
            tenantReady={tenantReady}
            needsLogin={needsLogin}
            analysis={state.analysis}
            analysisBusy={state.analysisBusy}
            analysisError={state.analysisError}
            onAnalyze={() => {
              if (state.file) void actions.analyze(state.file);
            }}
            onNavigate={setTab}
          />
        )}
      </div>
    </div>
  );
}
