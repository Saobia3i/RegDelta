import { Badge } from "../../../components";
import type { ImpactSummary } from "../types";

function verifyLabel(rate: number | null): string {
  return rate == null ? "not reported" : `${(rate * 100).toFixed(1)}%`;
}

export function ImpactSummaryCards({ summary }: { summary: ImpactSummary }) {
  return (
    <div className="rd-result-grid rd-impact-summary-grid">
      <article className="rd-result-card">
        <div className="rd-impact-summary-head">
          <span className="rd-kicker">
            IMPACT SUMMARY · {summary.provider.toUpperCase()} ({summary.model})
          </span>
          <span className="rd-impact-summary-badges">
            <Badge kind="DRAFT" />
            {summary.is_sample && <Badge kind="SAMPLE" />}
          </span>
        </div>
        <p dir="auto" style={{ whiteSpace: "pre-line" }}>
          {summary.summary}
        </p>
        <dl className="rd-impact-run-facts">
          <div>
            <dt>Provider</dt>
            <dd>{summary.provider}</dd>
          </div>
          <div>
            <dt>Model</dt>
            <dd className="mono">{summary.model}</dd>
          </div>
          <div>
            <dt>Quote verify rate</dt>
            <dd>{verifyLabel(summary.verify_rate)}</dd>
          </div>
          <div>
            <dt>Policy</dt>
            <dd>
              {summary.policy_label || "Not reported"}
              {summary.is_sample ? " (SAMPLE)" : ""}
            </dd>
          </div>
        </dl>
      </article>
      <article className="rd-result-card rd-bangla-card">
        <span className="rd-kicker">
          Bangla action plan · <Badge kind="DRAFT" />
        </span>
        <p lang="bn" dir="auto" style={{ whiteSpace: "pre-line" }}>
          {summary.bangla_summary}
        </p>
        <small className="muted">
          A Bangla-speaking reviewer must check this text before it is used with a client.
        </small>
      </article>
    </div>
  );
}
