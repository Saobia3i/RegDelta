import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, hasToken } from "../api";
import type { Me } from "../ui";

export interface ProviderInfo {
  provider: string;
  label: string;
  available: boolean;
  default_model: string;
  models: string[];
  local: boolean;
}

export interface ProvidersPayload {
  active_provider: string;
  active_model: string;
  fallback_chain: string[];
  providers: ProviderInfo[];
}

export type WorkspaceMembership = Me["memberships"][number];

interface RegulatoryWorkspaceContextValue {
  workspaces: WorkspaceMembership[];
  workspaceId: string;
  setWorkspaceId: (id: string) => void;
  activeWorkspace: WorkspaceMembership | null;
  providerCatalog: ProvidersPayload | null;
  providerLoading: boolean;
  providerError: string | null;
  refreshProviders: () => void;
}

const STORAGE_KEY = "RegDelta_workspace_id";

const RegulatoryWorkspaceContext = createContext<RegulatoryWorkspaceContextValue | null>(null);

export function RegulatoryWorkspaceProvider({
  me,
  children,
}: {
  me: Me;
  children: ReactNode;
}) {
  const workspaces = useMemo(
    () => me.memberships.filter((m) => m.permissions.includes("ai.run")),
    [me.memberships]
  );

  const [workspaceId, setWorkspaceIdState] = useState<string>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved && workspaces.some((w) => w.tenant_id === saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return workspaces[0]?.tenant_id || "";
  });

  useEffect(() => {
    if (!workspaces.length) {
      if (workspaceId) setWorkspaceIdState("");
      return;
    }
    if (!workspaces.some((w) => w.tenant_id === workspaceId)) {
      const next = workspaces[0].tenant_id;
      setWorkspaceIdState(next);
      try {
        sessionStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
    }
  }, [workspaces, workspaceId]);

  const setWorkspaceId = (id: string) => {
    setWorkspaceIdState(id);
    try {
      if (id) sessionStorage.setItem(STORAGE_KEY, id);
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const [providerCatalog, setProviderCatalog] = useState<ProvidersPayload | null>(null);
  const [providerLoading, setProviderLoading] = useState(false);
  const [providerError, setProviderError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!hasToken()) {
      setProviderCatalog(null);
      setProviderError(null);
      return;
    }
    let active = true;
    setProviderLoading(true);
    setProviderError(null);
    api
      .get<ProvidersPayload>("/v1/regulatory/ai-providers")
      .then((data) => {
        if (active) setProviderCatalog(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setProviderError(err instanceof Error ? err.message : "Could not load AI provider status.");
        }
      })
      .finally(() => {
        if (active) setProviderLoading(false);
      });
    return () => {
      active = false;
    };
  }, [me.id, nonce]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.tenant_id === workspaceId) ?? null,
    [workspaces, workspaceId]
  );

  const value: RegulatoryWorkspaceContextValue = {
    workspaces,
    workspaceId,
    setWorkspaceId,
    activeWorkspace,
    providerCatalog,
    providerLoading,
    providerError,
    refreshProviders: () => setNonce((n) => n + 1),
  };

  return (
    <RegulatoryWorkspaceContext.Provider value={value}>
      {children}
    </RegulatoryWorkspaceContext.Provider>
  );
}

export function useRegulatoryWorkspace() {
  const ctx = useContext(RegulatoryWorkspaceContext);
  if (!ctx) {
    throw new Error("useRegulatoryWorkspace must be used within RegulatoryWorkspaceProvider");
  }
  return ctx;
}
