import { Banner, Button, Card } from "../../../components";
import type {
  ClientProfile,
  FrameworkComparison,
  PolicyOption,
  ProviderChoice,
  ProvidersPayload,
} from "../types";
import { ClientProfileForm } from "./ClientProfileForm";
import { PolicySourceCard } from "./PolicySourceCard";
import { ProviderModelPicker } from "./ProviderModelPicker";
import { WhatWillRun } from "./WhatWillRun";

interface ClientPolicyTabProps {
  tenantReady: boolean;
  needsLogin: boolean;
  onSignIn: () => void;
  comparison: FrameworkComparison | null;
  onNavigate: (tab: string) => void;
  profile: ClientProfile;
  onProfileField: (field: keyof ClientProfile, value: string) => void;
  provider: ProviderChoice;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  catalog: ProvidersPayload | null;
  catalogError: string | null;
  catalogLoading: boolean;
  onSaveProfile: () => void;
  savingProfile: boolean;
  profileNotice: string | null;
  tenantId: string;
  policies: PolicyOption[];
  policiesLoading: boolean;
  policiesError: string | null;
  selectedPolicyId: string;
  onSelectPolicy: (policyId: string) => void;
  customPolicyText: string;
  onCustomPolicyText: (text: string) => void;
}

export function ClientPolicyTab({
  tenantReady,
  needsLogin,
  onSignIn,
  comparison,
  onNavigate,
  profile,
  onProfileField,
  provider,
  onProviderChange,
  onModelChange,
  catalog,
  catalogError,
  catalogLoading,
  onSaveProfile,
  savingProfile,
  profileNotice,
  tenantId,
  policies,
  policiesLoading,
  policiesError,
  selectedPolicyId,
  onSelectPolicy,
  customPolicyText,
  onCustomPolicyText,
}: ClientPolicyTabProps) {
  const selectedPolicy = policies.find((policy) => policy.id === selectedPolicyId);
  const isCustom = selectedPolicyId === "custom";
  const policyLabel = isCustom
    ? "Custom pasted policy"
    : selectedPolicy?.title || "No policy selected";
  const isSample = !!selectedPolicy?.is_sample;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div className="rd-hero-input-head">
        <div>
          <span className="rd-kicker">Steps 3–5 · Client context for mapping and drafting</span>
          <h2>Choose the policy source and profile used by the AI steps</h2>
        </div>
      </div>

      {needsLogin && (
        <Banner
          tone="warning"
          title="Sign in required"
          action={
            <Button size="sm" variant="secondary" onClick={onSignIn}>
              Sign in
            </Button>
          }
        >
          The policy, profile, and impact endpoints are authenticated and tenant-scoped.
        </Banner>
      )}

      {!tenantReady && !needsLogin && (
        <Banner tone="warning" title="Workspace required">
          Select a workspace to load its policies and saved profile defaults.
        </Banner>
      )}

      <div className="rd-client-policy-grid">
        <Card title="Client profile">
          <ClientProfileForm
            profile={profile}
            onProfileField={onProfileField}
            onSave={onSaveProfile}
            saving={savingProfile}
            notice={profileNotice}
            tenantId={tenantId}
          />
        </Card>

        <Card title="AI provider and model">
          <div className="rd-client-policy-provider">
            {catalogError && (
              <Banner tone="warning" title="Provider catalog unavailable">
                {catalogError} Auto still works because the server chooses an available provider.
              </Banner>
            )}
            <ProviderModelPicker
              idPrefix="policy"
              provider={provider}
              onProviderChange={onProviderChange}
              onModelChange={onModelChange}
              catalog={catalog}
              autoHelp="Shared with the Compare tab. Auto lets the server pick a ready provider for impact and summary runs."
            />
            <small className="muted">
              {catalogLoading && !catalog
                ? "Loading the provider catalog…"
                : "This selection is shared with the Compare tab. It does not change the deterministic comparison."}
            </small>
          </div>
        </Card>
      </div>

      <PolicySourceCard
        policies={policies}
        loading={policiesLoading}
        error={policiesError}
        selectedPolicyId={selectedPolicyId}
        onSelectPolicy={onSelectPolicy}
        customPolicyText={customPolicyText}
        onCustomPolicyText={onCustomPolicyText}
      />

      <WhatWillRun
        comparison={comparison}
        policyLabel={policyLabel}
        isSample={isSample}
        profile={profile}
        provider={provider}
        catalog={catalog}
        onNavigate={onNavigate}
      />
    </div>
  );
}
