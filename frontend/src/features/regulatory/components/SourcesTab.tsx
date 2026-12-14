import { useState } from "react";
import {
  Banner,
  Button,
  CodeText,
  DataTable,
  type Column,
} from "../../../components";
import { formatTimestamp } from "../helpers";
import type { NewWatchSource, WatchCheckNotice } from "../hooks/useWatchSources";
import type { WatchSource, WatchSourceType } from "../types";
import { AddWatchSourceDialog } from "./AddWatchSourceDialog";

interface SourcesTabProps {
  tenantReady: boolean;
  sources: WatchSource[];
  loading: boolean;
  error: string | null;
  busy: boolean;
  checkingId: string | null;
  backgroundId: string | null;
  notice: WatchCheckNotice | null;
  onAdd: (input: NewWatchSource) => Promise<{ ok: boolean; error: string | null }>;
  onCheck: (sourceId?: string, options?: { background?: boolean }) => Promise<void>;
  onRefresh: () => Promise<void>;
  onClearNotice: () => void;
}

const TYPE_LABELS: Record<WatchSourceType, string> = {
  bundled: "Bundled",
  folder: "Watched folder",
  url: "Public URL",
};

function statusTone(status: string): string {
  if (status === "error") return "conflict";
  if (status === "changed" || status === "new_version") return "review";
  return "found";
}

export function SourcesTab({
  tenantReady,
  sources,
  loading,
  error,
  busy,
  checkingId,
  backgroundId,
  notice,
  onAdd,
  onCheck,
  onRefresh,
  onClearNotice,
}: SourcesTabProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const columns: Column<WatchSource>[] = [
    {
      key: "name",
      header: "Source",
      render: (source) => (
        <div>
          <b>{source.name}</b>
          <br />
          <small className="muted">{source.framework_code}</small>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (source) => TYPE_LABELS[source.source_type as WatchSourceType] || source.source_type,
    },
    {
      key: "uri",
      header: "URI",
      render: (source) => (
        <code className="mono" title={source.source_uri}>
          {source.source_uri || "—"}
        </code>
      ),
    },
    {
      key: "version",
      header: "Version label",
      render: (source) => source.last_version_label || "—",
    },
    {
      key: "checked",
      header: "Last checked",
      sortable: true,
      sortValue: (source) => source.last_checked_at || "",
      render: (source) => formatTimestamp(source.last_checked_at),
    },
    {
      key: "changed",
      header: "Last change detected",
      sortable: true,
      sortValue: (source) => source.last_change_detected_at || "",
      render: (source) => formatTimestamp(source.last_change_detected_at),
    },
    {
      key: "sha",
      header: "SHA-256",
      render: (source) =>
        source.last_sha256 ? (
          <CodeText value={source.last_sha256} truncate={16} label="Copy SHA-256" />
        ) : (
          "—"
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (source) => (
        <span className={`rd-status-chip rd-status-chip--${statusTone(source.status)}`}>
          {source.status || "unknown"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (source) => (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            loading={checkingId === source.id}
            disabled={backgroundId === source.id}
            onClick={() => void onCheck(source.id)}
          >
            Check now
          </Button>
          <Button
            size="sm"
            variant="ghost"
            loading={backgroundId === source.id}
            disabled={checkingId === source.id}
            onClick={() => void onCheck(source.id, { background: true })}
          >
            Run in background
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <Banner tone="info" title="Automatic check every 6 hours">
        RegDelta checks every watch source every 6 hours; use Check now for an immediate SHA-256
        comparison, or Run in background to queue the same check as a worker job.
      </Banner>

      {!tenantReady && (
        <Banner tone="warning" title="Workspace required">
          Sign in to a workspace with <code className="mono">ai.run</code> to manage watch sources.
        </Banner>
      )}

      {notice && (
        <Banner
          tone={notice.tone === "warning" ? "warning" : "info"}
          title={notice.title}
          action={
            <Button size="sm" variant="ghost" onClick={onClearNotice}>
              Dismiss
            </Button>
          }
        >
          {notice.sourceName}
          {notice.detail ? ` · ${notice.detail}` : ""}
        </Banner>
      )}

      <div className="rd-hero-input-head">
        <div>
          <span className="rd-kicker">Step 1 · Source registry</span>
          <h2>Watched regulatory sources</h2>
        </div>
        <Button variant="primary" onClick={() => setDialogOpen(true)} disabled={!tenantReady}>
          Add source
        </Button>
      </div>

      <DataTable
        rows={sources}
        columns={columns}
        rowKey={(source) => source.id}
        loading={loading}
        error={error}
        onRetry={() => void onRefresh()}
        emptyMessage="No watch sources exist for this workspace."
        emptyActionLabel={tenantReady ? "Add source" : undefined}
        onEmptyAction={tenantReady ? () => setDialogOpen(true) : undefined}
        caption="Watched regulatory sources with SHA-256 and check status"
      />

      <AddWatchSourceDialog
        open={dialogOpen}
        busy={busy}
        onClose={() => setDialogOpen(false)}
        onAdd={onAdd}
      />
    </div>
  );
}
