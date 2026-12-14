import { Banner, CodeText } from "../../../components";
import type { FrameworkComparison } from "../types";

export function ComparisonHeader({ comparison }: { comparison: FrameworkComparison }) {
  const { input, old_version_source: baseline, model_review: review } = comparison;

  return (
    <section aria-label="Comparison provenance">
      <div className="rd-doc-source">
        <b>Input · {input.file_name}</b>
        <span>
          {input.page_count} pages · {input.parsed_sections} sections parsed · {input.document_type}
        </span>
        <CodeText
          value={input.sha256}
          label="Copy input SHA-256"
          truncate={24}
          className="rd-doc-source__code"
        />
        <b>Baseline · {baseline?.file ?? "Bundled NIST CSF 1.1 core"}</b>
        <span>
          {baseline?.version ?? "Bundled reference"}{" "}
          {baseline?.url && (
            <a href={baseline.url} target="_blank" rel="noreferrer">
              Public source
            </a>
          )}
        </span>
        {baseline?.sha256 ? (
          <CodeText
            value={baseline.sha256}
            label="Copy baseline SHA-256"
            truncate={24}
            className="rd-doc-source__code"
          />
        ) : (
          <span className="muted">Baseline hash not reported.</span>
        )}
        <span className="rd-doc-source__algo">
          Algorithm · matches sections by ID and text similarity, then assigns remaining pairs.
          <small title={comparison.algorithm}>Deterministic unless AI labeling runs.</small>
        </span>
      </div>

      {review &&
        (review.provider ? (
          <Banner tone="info" title="AI model reviewed borderline pairs">
            {review.provider} · {review.model} · {review.remaining_unclear} pair
            {review.remaining_unclear === 1 ? "" : "s"} still marked unclear.
          </Banner>
        ) : (
          <Banner tone="warning" title="AI review could not run">
            The selected provider was unavailable. {review.remaining_unclear} borderline pair
            {review.remaining_unclear === 1 ? "" : "s"} remain unclear and flagged for review.
          </Banner>
        ))}
    </section>
  );
}
