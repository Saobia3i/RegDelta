import { Banner, Button, FileDrop } from "../../../components";
import type {
  FrameworkComparison,
  ProviderChoice,
  ProvidersPayload,
} from "../types";
import { CompareOptions } from "./CompareOptions";
import { ComparisonHeader } from "./ComparisonHeader";
import { ComparisonMetrics } from "./ComparisonMetrics";
import { ComparisonResults } from "./ComparisonResults";

interface CompareTabProps {
  file: File | null;
  tenantReady: boolean;
  needsLogin: boolean;
  onSignIn: () => void;
  onFile: (file: File | null) => void;
  onCompare: () => void;
  comparisonBusy: boolean;
  comparisonError: string | null;
  comparison: FrameworkComparison | null;
  resolveUnclear: boolean;
  onResolveUnclear: (value: boolean) => void;
  provider: ProviderChoice;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  catalog: ProvidersPayload | null;
  catalogError: string | null;
  catalogLoading: boolean;
}

export function CompareTab({
  file,
  tenantReady,
  needsLogin,
  onSignIn,
  onFile,
  onCompare,
  comparisonBusy,
  comparisonError,
  comparison,
  resolveUnclear,
  onResolveUnclear,
  provider,
  onProviderChange,
  onModelChange,
  catalog,
  catalogError,
  catalogLoading,
}: CompareTabProps) {
  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <div className="rd-hero-input-head">
        <div>
          <span className="rd-kicker">Step 2 · Deterministic comparison</span>
          <h2>Compare an uploaded framework version</h2>
        </div>
      </div>

      {needsLogin && (
        <Banner
          tone="warning"
          title="Sign in required"
          action={
            <Button size="sm" variant="secondary" onClick={onSignIn}>
              Sign in
            </Button>
          }
        >
          The comparison endpoint is authenticated and tenant-scoped.
        </Banner>
      )}

      <FileDrop
        label="NIST CSF 2.0 PDF or regulatory text"
        accept={[".pdf", "application/pdf", ".txt", ".md"]}
        file={file}
        disabled={comparisonBusy}
        helperText="Text-based PDF, TXT, or Markdown · up to 12 MB"
        onFile={(next) => onFile(next)}
      />

      {file && (
        <div className="rd-compare-file" aria-live="polite">
          <span>
            <b>{file.name}</b> · {(file.size / 1024).toFixed(1)} KB
          </span>
          <Button variant="ghost" size="sm" disabled={comparisonBusy} onClick={() => onFile(null)}>
            Clear file
          </Button>
        </div>
      )}

      <CompareOptions
        resolveUnclear={resolveUnclear}
        onResolveUnclear={onResolveUnclear}
        provider={provider}
        onProviderChange={onProviderChange}
        onModelChange={onModelChange}
        catalog={catalog}
        catalogError={catalogLoading ? null : catalogError}
      />

      <div className="rd-submit-row">
        <span>
          Comparison runs only when you press Compare. AI labeling applies only to borderline pairs
          and never replaces the code comparison.
        </span>
        <Button
          variant="primary"
          disabled={!file || !tenantReady || comparisonBusy}
          loading={comparisonBusy}
          onClick={onCompare}
        >
          Compare uploaded document
        </Button>
      </div>

      {comparisonBusy && (
        <Banner tone="info" title="Comparing">
          Reading the selected document, extracting sections, and scoring the comparison.
        </Banner>
      )}
      {comparisonError && (
        <Banner tone="unsupported" title="Comparison did not complete">
          {comparisonError}
        </Banner>
      )}

      {comparison ? (
        <div className="rd-compare-output">
          <ComparisonHeader comparison={comparison} />
          <ComparisonMetrics comparison={comparison} />
          <ComparisonResults comparison={comparison} />
        </div>
      ) : (
        !comparisonBusy && (
          <Banner tone="info" title="No comparison result">
            Select a file and press Compare. Previous comparison results are cleared when the file
            changes.
          </Banner>
        )
      )}
    </div>
  );
}
