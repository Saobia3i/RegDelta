import { useCallback, useEffect, useState } from "react";
import { hasToken } from "../../../api";
import { regulatoryApi } from "../api";
import { formatTimestamp } from "../helpers";
import type { WatchSource, WatchSourceType } from "../types";

export interface NewWatchSource {
  name: string;
  sourceType: WatchSourceType;
  sourceUri: string;
}

export interface WatchCheckNotice {
  sourceId: string;
  sourceName: string;
  tone: "info" | "warning" | "success";
  title: string;
  detail: string | null;
}

export function useWatchSources(tenantId: string) {
  const [sources, setSources] = useState<WatchSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [backgroundId, setBackgroundId] = useState<string | null>(null);
  const [notice, setNotice] = useState<WatchCheckNotice | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!tenantId) {
      setSources([]);
      return;
    }
    setSources(await regulatoryApi.listWatchSources(tenantId));
  }, [tenantId]);

  useEffect(() => {
    if (!tenantId || !hasToken()) {
      setSources([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    regulatoryApi
      .listWatchSources(tenantId)
      .then((rows) => {
        if (active) setSources(rows);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setSources([]);
        setError(reason instanceof Error ? reason.message : "Could not load watch sources.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId]);

  async function addSource(input: NewWatchSource): Promise<{ ok: boolean; error: string | null }> {
    if (!tenantId) return { ok: false, error: "Select a workspace first." };
    setBusy(true);
    setAddError(null);
    setNotice(null);
    try {
      await regulatoryApi.addWatchSource(tenantId, input);
      await refresh();
      setNotice({
        sourceId: "",
        sourceName: input.name.trim(),
        tone: "success",
        title: "Watch source registered.",
        detail: null,
      });
      return { ok: true, error: null };
    } catch (reason) {
      const message =
        reason instanceof Error ? reason.message : "Could not register watch source.";
      setAddError(message);
      return { ok: false, error: message };
    } finally {
      setBusy(false);
    }
  }

  async function checkSource(sourceId?: string, options: { background?: boolean } = {}) {
    if (!tenantId) return;
    const source = sourceId ? sources.find((item) => item.id === sourceId) : sources[0];
    const sourceName = source?.name || "Watched source";
    const background = options.background === true;
    if (background) setBackgroundId(sourceId || "default");
    else setCheckingId(sourceId || "default");
    setNotice(null);
    try {
      const result = await regulatoryApi.checkWatchSource(tenantId, sourceId, background);
      if (result.queued) {
        setNotice({
          sourceId: sourceId || "",
          sourceName,
          tone: "info",
          title: "Background check queued.",
          detail: result.job_id
            ? `Job ${result.job_id.slice(0, 8)}… · refresh the source list in a moment.`
            : "Refresh the source list in a moment.",
        });
      } else if (result.error) {
        setNotice({
          sourceId: sourceId || "",
          sourceName,
          tone: "warning",
          title: "Watch check failed.",
          detail: result.error,
        });
      } else if (result.new_version_detected) {
        const digest = result.current_sha256?.slice(0, 16);
        setNotice({
          sourceId: sourceId || "",
          sourceName,
          tone: "warning",
          title: `New version detected (${result.version_label || "updated"}).`,
          detail: `Checked ${formatTimestamp(result.checked_at)} · SHA-256 ${
            digest ?? "unavailable"
          }…`,
        });
      } else {
        const digest = result.current_sha256?.slice(0, 16);
        setNotice({
          sourceId: sourceId || "",
          sourceName,
          tone: "info",
          title: `No change since ${formatTimestamp(result.checked_at)}.`,
          detail: `SHA-256 ${digest ?? "unavailable"}…`,
        });
      }
      await refresh();
    } catch (reason) {
      setNotice({
        sourceId: sourceId || "",
        sourceName,
        tone: "warning",
        title: "Watch check failed.",
        detail:
          reason instanceof Error
            ? reason.message
            : "The server did not return a check result.",
      });
    } finally {
      setCheckingId(null);
      setBackgroundId(null);
    }
  }

  return {
    sources,
    loading,
    error,
    busy,
    checkingId,
    backgroundId,
    notice,
    addError,
    addSource,
    checkSource,
    refresh,
    clearNotice: () => setNotice(null),
  };
}
