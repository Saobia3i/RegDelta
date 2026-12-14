import { Badge, Button, Card } from "../../../components";
import { IMPACT_LABELS } from "../helpers";
import { LANGUAGE_LABELS, TONE_LABELS } from "../profileLabels";
import type {
  ClientProfile,
  FindingRecord,
  ImpactSummary,
  ProviderChoice,
  ProvidersPayload,
} from "../types";

interface ImpactRunPanelProps {
  tenantReady: boolean;
  policyLabel: string;
  isSample: boolean;
  profile: ClientProfile;
  provider: ProviderChoice;
  catalog: ProvidersPayload | null;
  impactSummary: ImpactSummary | null;
  findings: FindingRecord[];
  impactBusy: boolean;
  onRunImpact: () => void;
  onNavigate: (tab: string) => void;
}

function providerText(provider: ProviderChoice, catalog: ProvidersPayload | null): string {
  if (provider.provider !== "auto") {
    return `${provider.provider}${provider.model ? ` / ${provider.model}` : " (default model)"}`;
  }
  if (catalog?.active_provider) {
    return `Auto · currently ${catalog.active_provider} / ${catalog.active_model}`;
  }
  return "Auto (server chooses a ready provider)";
}

export function ImpactRunPanel({
  tenantReady,
  policyLabel,
  isSample,
  profile,
  provider,
  catalog,
  impactSummary,
  findings,
  impactBusy,
  onRunImpact,
  onNavigate,
}: ImpactRunPanelProps) {
  const byStatus = findings.reduce<Record<string, number>>((counts, finding) => {
    counts[finding.impact_status] = (counts[finding.impact_status] || 0) + 1;
    return counts;
  }, {});
  const latestFinding = findings[0];

  return (
    <Card
      title="Run policy impact mapping"
      actions={
        <span className="rd-impact-run-actions">
          <Button size="sm" variant="secondary" onClick={() => onNavigate("policy")}>
            Change policy or profile
          </Button>
          <Button
            variant="primary"
            loading={impactBusy}
            disabled={!tenantReady || impactBusy}
            onClick={onRunImpact}
          >
            Run impact mapping
          </Button>
        </span>
      }
    >
      <div className="rd-impact-run-context">
        <div>
          <span className="rd-kicker">Policy source</span>
          <p>
            <b>{policyLabel}</b> {isSample && <Badge kind="SAMPLE" />}
          </p>
        </div>
        <div>
          <span className="rd-kicker">Profile used for drafts</span>
          <p>
            {profile.industry} · {TONE_LABELS[profile.policy_tone] || profile.policy_tone} ·{" "}
            {profile.jurisdiction} ·{" "}
            {LANGUAGE_LABELS[profile.preferred_language] || profile.preferred_language}
          </p>
        </div>
        <div>
          <span className="rd-kicker">Provider and model</span>
          <p className="mono">{providerText(provider, catalog)}</p>
        </div>
      </div>

      <div className="rd-impact-run-facts rd-impact-run-facts--inline">
        <div>
          <dt>Findings loaded</dt>
          <dd>{findings.length}</dd>
        </div>
        {(["evidence_found", "evidence_missing", "conflict", "needs_human_review"] as const).map(
          (status) => (
            <div key={status}>
              <dt>{IMPACT_LABELS[status]}</dt>
              <dd>{byStatus[status] || 0}</dd>
            </div>
          )
        )}
        <div>
          <dt>Last summary</dt>
          <dd>{impactSummary ? `${impactSummary.provider} / ${impactSummary.model}` : "No run this session"}</dd>
        </div>
        <div>
          <dt>Latest finding</dt>
          <dd>
            {latestFinding
              ? latestFinding.new_id || latestFinding.row_id
              : "None persisted yet"}
          </dd>
        </div>
      </div>

      <p className="rd-impact-run-note">
        The run sends the selected policy and profile to the impact endpoint. Every row stays a{" "}
        <b>DRAFT</b> until a human reviewer approves, edits, or rejects it in the Review tab. This is
        not a compliance rating.
      </p>
    </Card>
  );
}
