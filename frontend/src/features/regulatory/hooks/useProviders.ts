import { useRegulatoryWorkspace } from "../../../app/RegulatoryWorkspaceContext";

export function useProviders() {
  const { providerCatalog, providerLoading, providerError, refreshProviders } =
    useRegulatoryWorkspace();
  return {
    catalog: providerCatalog,
    loading: providerLoading,
    error: providerError,
    refresh: refreshProviders,
  };
}
