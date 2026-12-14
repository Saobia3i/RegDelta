import { useEffect, useState } from "react";
import { hasToken } from "../../../api";
import { regulatoryApi } from "../api";
import type { PolicyOption } from "../types";

export function usePolicies(tenantId: string) {
  const [policies, setPolicies] = useState<PolicyOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId || !hasToken()) {
      setPolicies([]);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    regulatoryApi
      .getPolicies(tenantId)
      .then((rows) => {
        if (active) setPolicies(rows);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load client policies.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId]);

  return { policies, loading, error };
}
