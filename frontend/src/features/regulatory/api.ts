import { api } from "../../api";
import { buildComparisonContext } from "./helpers";
import type {
  ClientProfile,
  DecisionPayload,
  DecisionResult,
  DocumentResult,
  FindingRecord,
  FrameworkComparison,
  ImpactResponse,
  PolicyOption,
  ProviderChoice,
  ProvidersPayload,
  WatchCheckResponse,
  WatchSource,
  WatchSourceType,
} from "./types";

const enc = (value: string) => encodeURIComponent(value);

function appendProviderOverrides(form: FormData, provider: ProviderChoice): void {
  if (provider.provider !== "auto") form.append("provider_override", provider.provider);
  if (provider.model.trim()) form.append("model_override", provider.model.trim());
}

function appendProfile(form: FormData, profile: ClientProfile): void {
  form.append("client_industry", profile.industry);
  form.append("policy_tone", profile.policy_tone);
  form.append("jurisdiction", profile.jurisdiction);
  form.append("preferred_language", profile.preferred_language);
}

export interface CompareInput {
  tenantId: string;
  file: File;
  resolveUnclear: boolean;
  provider: ProviderChoice;
}

export function buildCompareForm(input: CompareInput): FormData {
  const form = new FormData();
  form.append("tenant_id", input.tenantId);
  form.append("file", input.file);
  form.append("resolve_unclear", String(input.resolveUnclear));
  appendProviderOverrides(form, input.provider);
  return form;
}

export interface AnalyzeInput {
  tenantId: string;
  file: File;
  profile: ClientProfile;
  provider: ProviderChoice;
  comparison: FrameworkComparison | null;
}

export function buildAnalyzeForm(input: AnalyzeInput): FormData {
  const form = new FormData();
  form.append("tenant_id", input.tenantId);
  form.append("source_label", "user_original");
  form.append("file", input.file);
  appendProfile(form, input.profile);
  appendProviderOverrides(form, input.provider);
  const context = buildComparisonContext(input.comparison);
  if (context) form.append("comparison_context", JSON.stringify(context));
  return form;
}

export interface ImpactInput {
  tenantId: string;
  profile: ClientProfile;
  provider: ProviderChoice;
  policyId: string;
  customPolicyText: string;
}

export function buildImpactForm(input: ImpactInput): FormData {
  const form = new FormData();
  form.append("tenant_id", input.tenantId);
  appendProfile(form, input.profile);
  appendProviderOverrides(form, input.provider);
  if (input.policyId === "sample") {
    form.append("use_sample_policy", "true");
    form.append("policy_label", "SAMPLE Client Access Policy");
  } else if (input.policyId === "custom") {
    form.append("policy_text", input.customPolicyText);
    form.append("policy_label", "Custom pasted client policy");
  } else {
    form.append("policy_id", input.policyId);
  }
  return form;
}

export const regulatoryApi = {
  getProviders: () => api.get<ProvidersPayload>("/v1/regulatory/ai-providers"),

  getProfile: (tenantId: string) =>
    api.get<ClientProfile>(`/v1/regulatory/profile?tenant_id=${enc(tenantId)}`),

  saveProfile: (tenantId: string, profile: ClientProfile) =>
    api.putJson<ClientProfile>("/v1/regulatory/profile", { tenant_id: tenantId, ...profile }),

  getPolicies: (tenantId: string) =>
    api.get<PolicyOption[]>(`/v1/regulatory/policies?tenant_id=${enc(tenantId)}`),

  listWatchSources: (tenantId: string) =>
    api.get<WatchSource[]>(`/v1/regulatory/watch-sources?tenant_id=${enc(tenantId)}`),

  addWatchSource: (
    tenantId: string,
    input: { name: string; sourceType: WatchSourceType; sourceUri: string }
  ) =>
    api.post("/v1/regulatory/watch-sources", {
      tenant_id: tenantId,
      name: input.name,
      source_type: input.sourceType,
      source_uri: input.sourceUri,
    }),

  checkWatchSource: (tenantId: string, sourceId?: string, asyncJob = false) =>
    api.post<WatchCheckResponse>("/v1/regulatory/watch-sources/check", {
      tenant_id: tenantId,
      source_id: sourceId || null,
      async_job: asyncJob,
    }),

  compareUpload: (input: CompareInput) =>
    api.form<FrameworkComparison>("/v1/regulatory/compare-framework-upload", buildCompareForm(input)),

  analyzeUpload: (input: AnalyzeInput) =>
    api.form<DocumentResult>("/v1/regulatory/analyze-upload", buildAnalyzeForm(input)),

  analyzeImpact: (input: ImpactInput) =>
    api.form<ImpactResponse>("/v1/regulatory/analyze-impact", buildImpactForm(input)),

  listFindings: (tenantId: string, reviewState?: string) =>
    api.get<FindingRecord[]>(
      `/v1/regulatory/findings?tenant_id=${enc(tenantId)}${reviewState ? `&review_state=${enc(reviewState)}` : ""}`
    ),

  decideFinding: (findingId: string, payload: DecisionPayload) =>
    api.post<DecisionResult>(`/v1/regulatory/findings/${enc(findingId)}/decision`, payload),
};
