import { Banner, Button, Field, Select } from "../../../components";
import type { ClientProfile } from "../types";

const INDUSTRIES = [
  "Financial Services / Banking",
  "B2B SaaS / Cloud Platform",
  "Healthcare / MedTech",
  "E-Commerce / Fintech",
];

const TONES = [
  { value: "formal_regulatory", label: "Formal regulatory" },
  { value: "concise_operational", label: "Concise operational" },
  { value: "board_executive", label: "Board / executive" },
];

const JURISDICTIONS = [
  "NIST CSF 2.0",
  "Bangladesh Bank ICT Guidelines",
  "Dual: NIST CSF 2.0 + Bangladesh Bank",
];

const LANGUAGES = [
  { value: "bilingual_en_bn", label: "Bilingual (English + বাংলা)" },
  { value: "en", label: "English primary" },
  { value: "bn", label: "Bangla primary (বাংলা)" },
];

interface ClientProfileFormProps {
  profile: ClientProfile;
  onProfileField: (field: keyof ClientProfile, value: string) => void;
  onSave: () => void;
  saving: boolean;
  notice: string | null;
  tenantId: string;
}

function option(values: string[]) {
  return values.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ));
}

export function ClientProfileForm({
  profile,
  onProfileField,
  onSave,
  saving,
  notice,
  tenantId,
}: ClientProfileFormProps) {
  const noticeIsError = !!notice && !/saved/i.test(notice);

  return (
    <div className="rd-client-profile">
      <Banner tone="info" title="This profile changes the DRAFT output">
        Industry, tone, jurisdiction, and language are sent with the impact and summary requests.
        They shape the wording of drafts; they never change the code comparison or the evidence
        verdict.
      </Banner>

      <div className="rd-profile-grid">
        <Field label="Industry" htmlFor="client-industry">
          <Select
            id="client-industry"
            value={profile.industry}
            onChange={(event) => onProfileField("industry", event.target.value)}
          >
            {option(INDUSTRIES)}
          </Select>
        </Field>
        <Field label="Policy drafting tone" htmlFor="client-tone">
          <Select
            id="client-tone"
            value={profile.policy_tone}
            onChange={(event) => onProfileField("policy_tone", event.target.value)}
          >
            {TONES.map((tone) => (
              <option key={tone.value} value={tone.value}>
                {tone.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Jurisdiction / framework" htmlFor="client-jurisdiction">
          <Select
            id="client-jurisdiction"
            value={profile.jurisdiction}
            onChange={(event) => onProfileField("jurisdiction", event.target.value)}
          >
            {option(JURISDICTIONS)}
          </Select>
        </Field>
        <Field label="Preferred output language" htmlFor="client-language">
          <Select
            id="client-language"
            value={profile.preferred_language}
            onChange={(event) => onProfileField("preferred_language", event.target.value)}
          >
            {LANGUAGES.map((language) => (
              <option key={language.value} value={language.value}>
                {language.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="rd-client-profile__footer">
        <small className="muted">
          Saves these values as the workspace default (PUT /v1/regulatory/profile). Existing drafts
          are not re-generated.
        </small>
        <Button
          size="sm"
          variant="secondary"
          loading={saving}
          disabled={!tenantId || saving}
          onClick={onSave}
        >
          Save as workspace default
        </Button>
      </div>

      {notice && (
        <Banner tone={noticeIsError ? "warning" : "info"} title="Workspace profile">
          {notice}
        </Banner>
      )}
    </div>
  );
}
