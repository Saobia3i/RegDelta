import { Badge, Banner, Card, Field, Select, Textarea } from "../../../components";
import { countPolicySections, formatPolicyCount } from "../policyHelpers";
import type { PolicyOption } from "../types";

interface PolicySourceCardProps {
  policies: PolicyOption[];
  loading: boolean;
  error: string | null;
  selectedPolicyId: string;
  onSelectPolicy: (policyId: string) => void;
  customPolicyText: string;
  onCustomPolicyText: (text: string) => void;
}

export function PolicySourceCard({
  policies,
  loading,
  error,
  selectedPolicyId,
  onSelectPolicy,
  customPolicyText,
  onCustomPolicyText,
}: PolicySourceCardProps) {
  const samplePolicies = policies.filter((policy) => policy.is_sample);
  const workspacePolicies = policies.filter((policy) => !policy.is_sample);
  const selected = policies.find((policy) => policy.id === selectedPolicyId);
  const isCustom = selectedPolicyId === "custom";
  const body = selected?.body_markdown || selected?.preview || "";
  const sections = selected ? countPolicySections(body) : 0;

  return (
    <Card
      title="Client policy source"
      actions={selected?.is_sample ? <Badge kind="SAMPLE" /> : undefined}
    >
      <div className="rd-policy-source">
        {error && (
          <Banner tone="warning" title="Policies could not be loaded">
            {error} The labelled SAMPLE policy and pasted text still work.
          </Banner>
        )}

        <Field
          label="Policy used for impact mapping"
          htmlFor="client-policy-source"
          help="Impact mapping uses exactly one policy source: the labelled SAMPLE policy, a workspace policy, or pasted text."
        >
          <Select
            id="client-policy-source"
            value={selectedPolicyId}
            disabled={loading && !policies.length}
            onChange={(event) => onSelectPolicy(event.target.value)}
          >
            {loading && !policies.length && <option value="">Loading policies…</option>}
            {samplePolicies.length > 0 && (
              <optgroup label="SAMPLE policy (synthetic)">
                {samplePolicies.map((policy) => (
                  <option key={policy.id} value={policy.id}>
                    [SAMPLE] {policy.title} ({policy.filename})
                  </option>
                ))}
              </optgroup>
            )}
            {workspacePolicies.length > 0 && (
              <optgroup label="Workspace policies">
                {workspacePolicies.map((policy) => (
                  <option key={policy.id} value={policy.id}>
                    {policy.title} ({policy.filename})
                  </option>
                ))}
              </optgroup>
            )}
            <option value="custom">Paste policy text…</option>
          </Select>
        </Field>

        {!loading && !error && policies.length === 0 && (
          <Banner tone="info" title="No workspace policies loaded">
            The labelled SAMPLE policy or pasted policy text can still be used for impact mapping.
          </Banner>
        )}

        {isCustom ? (
          <Field
            label="Pasted client policy text"
            htmlFor="client-policy-text"
            help={`${customPolicyText.length.toLocaleString()} characters. The text is sent to the impact endpoint as the policy source.`}
          >
            <Textarea
              id="client-policy-text"
              rows={8}
              value={customPolicyText}
              onChange={(event) => onCustomPolicyText(event.target.value)}
              placeholder="Paste the client policy sections that should be used as evidence…"
            />
          </Field>
        ) : selected ? (
          <div className="rd-policy-preview">
            <div className="rd-policy-preview__head">
              <div>
                <span className="rd-kicker">
                  {selected.is_sample ? "SAMPLE policy preview" : "Policy preview"} ·{" "}
                  {selected.filename}
                </span>
                <h4>{selected.title}</h4>
              </div>
              <span className="rd-policy-preview__meta">
                {formatPolicyCount(sections)}
                {" · "}
                {body.length.toLocaleString()} characters
              </span>
            </div>
            <p className="rd-policy-preview__text" dir="auto">
              {body
                ? `${body.slice(0, 900)}${body.length > 900 ? "…" : ""}`
                : "No preview text was returned for this policy."}
            </p>
            {selected.is_sample && (
              <Banner tone="warning" title="Synthetic sample policy">
                This SAMPLE policy is clearly labelled demo data and must not be treated as a client
                document or as evidence of compliance.
              </Banner>
            )}
          </div>
        ) : (
          !loading && (
            <Banner tone="info" title="No policy selected">
              Select a workspace policy, the labelled SAMPLE policy, or paste custom policy text
              before running impact mapping.
            </Banner>
          )
        )}
      </div>
    </Card>
  );
}
