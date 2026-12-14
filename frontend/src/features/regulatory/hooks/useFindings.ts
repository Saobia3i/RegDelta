import { useCallback, useEffect, useState } from "react";
import { hasToken } from "../../../api";
import { regulatoryApi } from "../api";
import { useRegulatory } from "../state/RegulatoryProvider";

export function useFindings(tenantId: string) {
  const { state, dispatch } = useRegulatory();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!tenantId) {
      dispatch({ type: "findings", findings: [] });
      return;
    }
    try {
      const rows = await regulatoryApi.listFindings(tenantId);
      dispatch({ type: "findings", findings: rows });
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load findings.");
    }
  }, [tenantId, dispatch]);

  useEffect(() => {
    if (!tenantId || !hasToken()) {
      dispatch({ type: "findings", findings: [] });
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    regulatoryApi
      .listFindings(tenantId)
      .then((rows) => {
        if (active) dispatch({ type: "findings", findings: rows });
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load findings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId, dispatch]);

  return { findings: state.findings, loading, error, reload };
}
