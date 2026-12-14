import { Button, Card } from "../../../components";
import type {
  ClientProfile,
  FrameworkComparison,
  ProviderChoice,
  ProvidersPayload,
} from "../types";
import { LANGUAGE_LABELS, TONE_LABELS } from "../profileLabels";

interface WhatWillRunProps {
  comparison: FrameworkComparison | null;
  policyLabel: string;
  isSample: boolean;
  profile: ClientProfile;
  provider: ProviderChoice;
  catalog: ProvidersPayload | null;
  onNavigate: (tab: string) => void;
}

export function WhatWillRun({
  comparison,
  policyLabel,
  isSample,
  profile,
  provider,
  catalog,
  onNavigate,
}: WhatWillRunProps) {
  const comparisonText = comparison
    ? `${comparison.changes.length} changes and ${comparison.metrics.unclear_count} unclear matches from your Compare run`
    : "the bundled NIST CSF 1.1 → 2.0 crosswalk (no Compare run in this session)";
  const providerText =
    provider.provider === "auto"
      ? `Auto (server chooses${
          catalog?.active_provider
            ? `; currently ${catalog.active_provider} / ${catalog.active_model}`
            : ""
        })`
      : `${provider.provider}${provider.model ? ` / ${provider.model}` : " (default model)"}`;
  const profileText = [
    profile.industry,
    TONE_LABELS[profile.policy_tone] || profile.policy_tone,
    profile.jurisdiction,
    LANGUAGE_LABELS[profile.preferred_language] || profile.preferred_language,
  ].join(" · ");

  return (
    <Card
      title="What will run"
      actions={
        <Button size="sm" variant="secondary" onClick={() => onNavigate("impact")}>
          Go to Impact
        </Button>
      }
    >
      <ol className="rd-what-will-run">
        <li>
          Rank candidate changes from {comparisonText} against the selected policy:{" "}
          <b>{policyLabel}</b>
          {isSample ? " (SAMPLE — synthetic demo data)" : ""}.
        </li>
        <li>
          Ask the selected model for schema-constrained impact rows: <b>Evidence found</b>,{" "}
          <b>Evidence missing</b>, <b>Conflict</b>, or <b>Needs human review</b>. No tools are
          given to the model.
        </li>
        <li>
          Verify every quoted regulation and policy passage in code against the source text. A quote
          that does not match is removed and the row is flagged for review.
        </li>
        <li>
          Keep every row as a <b>DRAFT</b>. Nothing is marked compliant or certified; approve, edit,
          or reject each finding in the Impact tab.
        </li>
      </ol>

      <dl className="rd-what-will-run__meta">
        <div>
          <dt>Provider</dt>
          <dd>{providerText}</dd>
        </div>
        <div>
          <dt>Profile</dt>
          <dd>{profileText}</dd>
        </div>
        <div>
          <dt>Trigger</dt>
          <dd>Runs only when you press Run impact mapping on the Impact tab.</dd>
        </div>
      </dl>
    </Card>
  );
}
