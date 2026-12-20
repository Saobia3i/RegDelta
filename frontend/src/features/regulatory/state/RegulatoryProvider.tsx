import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { hasToken } from "../../../api";
import { useMe } from "../../../ui";
import type {
  ClientProfile,
  DocumentResult,
  FindingRecord,
  FrameworkComparison,
  ImpactSummary,
  LastRun,
  ProviderChoice,
} from "../types";

export const DEFAULT_PROFILE: ClientProfile = {
  industry: "Financial Services / Banking",
  policy_tone: "formal_regulatory",
  jurisdiction: "NIST CSF 2.0",
  preferred_language: "bilingual_en_bn",
};

export interface RegulatoryState {
  tenantId: string;
  file: File | null;
  comparison: FrameworkComparison | null;
  analysis: DocumentResult | null;
  impactSummary: ImpactSummary | null;
  lastRun: LastRun | null;
  runs: LastRun[];
  findings: FindingRecord[];
  selectedFindingId: string | null;
  selectedPolicyId: string;
  profile: ClientProfile;
  provider: ProviderChoice;
  resolveUnclear: boolean;
  comparisonBusy: boolean;
  analysisBusy: boolean;
  impactBusy: boolean;
  comparisonError: string | null;
  analysisError: string | null;
  impactError: string | null;
}

type BusyKey = "comparison" | "analysis" | "impact";
type ErrorKey = "comparison" | "analysis" | "impact";

export type RegulatoryAction =
  | { type: "tenant"; tenantId: string }
  | { type: "file"; file: File | null }
  | { type: "comparison"; comparison: FrameworkComparison | null }
  | { type: "analysis"; analysis: DocumentResult | null }
  | { type: "impactSummary"; summary: ImpactSummary | null }
  | { type: "lastRun"; run: LastRun }
  | { type: "findings"; findings: FindingRecord[] }
  | { type: "mergeFindings"; findings: FindingRecord[] }
  | { type: "finding"; finding: FindingRecord }
  | { type: "selectFinding"; findingId: string | null }
  | { type: "policy"; policyId: string }
  | { type: "profile"; profile: Partial<ClientProfile> }
  | { type: "provider"; provider: Partial<ProviderChoice> }
  | { type: "resolveUnclear"; value: boolean }
  | { type: "busy"; key: BusyKey; value: boolean }
  | { type: "error"; key: ErrorKey; value: string | null };

function createInitialState(tenants: { tenant_id: string }[]): RegulatoryState {
  return {
    tenantId: tenants[0]?.tenant_id || "",
    file: null,
    comparison: null,
    analysis: null,
    impactSummary: null,
    lastRun: null,
    runs: [],
    findings: [],
    selectedFindingId: null,
    selectedPolicyId: "sample",
    profile: { ...DEFAULT_PROFILE },
    provider: { provider: "auto", model: "" },
    resolveUnclear: false,
    comparisonBusy: false,
    analysisBusy: false,
    impactBusy: false,
    comparisonError: null,
    analysisError: null,
    impactError: null,
  };
}

function reducer(state: RegulatoryState, action: RegulatoryAction): RegulatoryState {
  switch (action.type) {
    case "tenant":
      return {
        ...state,
        tenantId: action.tenantId,
        comparison: null,
        analysis: null,
        impactSummary: null,
        lastRun: null,
        runs: [],
        findings: [],
        selectedFindingId: null,
        comparisonError: null,
        analysisError: null,
        impactError: null,
      };
    case "file":
      return { ...state, file: action.file };
    case "comparison":
      return { ...state, comparison: action.comparison };
    case "analysis":
      return { ...state, analysis: action.analysis };
    case "impactSummary":
      return { ...state, impactSummary: action.summary };
    case "lastRun":
      return {
        ...state,
        lastRun: action.run,
        runs: [action.run, ...state.runs].slice(0, 20),
      };
    case "findings":
      return { ...state, findings: action.findings };
    case "mergeFindings": {
      const incoming = action.findings;
      const incomingIds = new Set(incoming.map((finding) => finding.id));
      return {
        ...state,
        findings: [...incoming, ...state.findings.filter((finding) => !incomingIds.has(finding.id))],
      };
    }
    case "finding":
      return {
        ...state,
        findings: state.findings.map((finding) =>
          finding.id === action.finding.id ? action.finding : finding
        ),
      };
    case "selectFinding":
      return { ...state, selectedFindingId: action.findingId };
    case "policy":
      return { ...state, selectedPolicyId: action.policyId };
    case "profile":
      return { ...state, profile: { ...state.profile, ...action.profile } };
    case "provider":
      return { ...state, provider: { ...state.provider, ...action.provider } };
    case "resolveUnclear":
      return { ...state, resolveUnclear: action.value };
    case "busy":
      return action.key === "comparison"
        ? { ...state, comparisonBusy: action.value }
        : action.key === "analysis"
          ? { ...state, analysisBusy: action.value }
          : { ...state, impactBusy: action.value };
    case "error":
      return action.key === "comparison"
        ? { ...state, comparisonError: action.value }
        : action.key === "analysis"
          ? { ...state, analysisError: action.value }
          : { ...state, impactError: action.value };
    default:
      return state;
  }
}

interface RegulatoryContextValue {
  state: RegulatoryState;
  dispatch: React.Dispatch<RegulatoryAction>;
  tenants: { tenant_id: string; tenant_name: string }[];
  needsLogin: boolean;
}

const RegulatoryContext = createContext<RegulatoryContextValue | null>(null);

export function RegulatoryProvider({ children }: { children: ReactNode }) {
  const me = useMe();
  const tenants = useMemo(
    () =>
      me.memberships
        .filter((membership) => membership.permissions.includes("ai.run"))
        .map((membership) => ({
          tenant_id: membership.tenant_id,
          tenant_name: membership.tenant_name,
        })),
    [me.memberships]
  );
  const [state, dispatch] = useReducer(reducer, tenants, createInitialState);

  useEffect(() => {
    if (!tenants.length) {
      if (state.tenantId) dispatch({ type: "tenant", tenantId: "" });
      return;
    }
    if (!tenants.some((tenant) => tenant.tenant_id === state.tenantId)) {
      dispatch({ type: "tenant", tenantId: tenants[0].tenant_id });
    }
  }, [tenants, state.tenantId]);

  // Session runs are in-memory only and must be cleared on sign-out.
  useEffect(() => {
    if (!hasToken() && state.runs.length) {
      dispatch({ type: "tenant", tenantId: "" });
    }
  }, [state.runs.length]);

  const value = useMemo(
    () => ({ state, dispatch, tenants, needsLogin: !hasToken() }),
    [state, tenants]
  );

  return <RegulatoryContext.Provider value={value}>{children}</RegulatoryContext.Provider>;
}

export function useRegulatory() {
  const ctx = useContext(RegulatoryContext);
  if (!ctx) throw new Error("useRegulatory must be used within RegulatoryProvider");
  return ctx;
}
