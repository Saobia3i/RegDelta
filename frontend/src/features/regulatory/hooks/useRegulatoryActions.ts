import { regulatoryApi } from "../api";
import { useRegulatory } from "../state/RegulatoryProvider";

export function useRegulatoryActions() {
  const { state, dispatch } = useRegulatory();

  async function compare(file: File) {
    if (!state.tenantId) return;
    dispatch({ type: "busy", key: "comparison", value: true });
    dispatch({ type: "error", key: "comparison", value: null });
    try {
      const comparison = await regulatoryApi.compareUpload({
        tenantId: state.tenantId,
        file,
        resolveUnclear: state.resolveUnclear,
        provider: state.provider,
      });
      dispatch({ type: "comparison", comparison });
    } catch (error) {
      dispatch({ type: "comparison", comparison: null });
      dispatch({
        type: "error",
        key: "comparison",
        value: error instanceof Error ? error.message : "Uploaded document could not be compared.",
      });
    } finally {
      dispatch({ type: "busy", key: "comparison", value: false });
    }
  }

  async function analyze(file: File) {
    if (!state.tenantId) return;
    dispatch({ type: "busy", key: "analysis", value: true });
    dispatch({ type: "error", key: "analysis", value: null });
    dispatch({ type: "analysis", analysis: null });
    try {
      const analysis = await regulatoryApi.analyzeUpload({
        tenantId: state.tenantId,
        file,
        profile: state.profile,
        provider: state.provider,
        comparison: state.comparison,
      });
      dispatch({ type: "analysis", analysis });
      dispatch({
        type: "lastRun",
        run: {
          kind: "analysis",
          provider: analysis.run.provider,
          model: analysis.run.model,
          inputTokens: analysis.run.input_tokens,
          outputTokens: analysis.run.output_tokens,
          costUsd: analysis.run.cost_usd,
          latencyMs: analysis.run.latency_ms,
          at: Date.now(),
          requestId: analysis.run.request_id ?? null,
          mock: analysis.run.provider === "mock",
        },
      });
    } catch (error) {
      dispatch({
        type: "error",
        key: "analysis",
        value: error instanceof Error ? error.message : "AI analysis failed. No result was created.",
      });
    } finally {
      dispatch({ type: "busy", key: "analysis", value: false });
    }
  }

  async function runImpact(customPolicyText: string) {
    if (!state.tenantId) return;
    dispatch({ type: "busy", key: "impact", value: true });
    dispatch({ type: "error", key: "impact", value: null });
    try {
      const response = await regulatoryApi.analyzeImpact({
        tenantId: state.tenantId,
        profile: state.profile,
        provider: state.provider,
        policyId: state.selectedPolicyId,
        customPolicyText,
      });
      dispatch({
        type: "impactSummary",
        summary: {
          summary: response.result.summary,
          bangla_summary: response.result.bangla_summary,
          provider: response.run.provider,
          model: response.run.model,
          verify_rate: response.verification?.quote_verify_rate ?? null,
          is_sample: !!response.source?.is_sample,
          policy_label: response.source?.policy_file ?? null,
        },
      });
      dispatch({
        type: "lastRun",
        run: {
          kind: "impact",
          provider: response.run.provider,
          model: response.run.model,
          inputTokens: response.run.input_tokens,
          outputTokens: response.run.output_tokens,
          costUsd: response.run.cost_usd,
          latencyMs: response.run.latency_ms,
          at: Date.now(),
          requestId: response.run.request_id ?? null,
          mock: response.run.provider === "mock",
        },
      });
      dispatch({ type: "mergeFindings", findings: response.result.changes });
    } catch (error) {
      dispatch({
        type: "error",
        key: "impact",
        value: error instanceof Error ? error.message : "Policy impact mapping failed.",
      });
    } finally {
      dispatch({ type: "busy", key: "impact", value: false });
    }
  }

  return {
    compare,
    analyze,
    runImpact,
    comparisonBusy: state.comparisonBusy,
    analysisBusy: state.analysisBusy,
    impactBusy: state.impactBusy,
  };
}
