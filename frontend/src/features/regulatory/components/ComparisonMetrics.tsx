import type { FrameworkComparison } from "../types";

function ratio(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function ComparisonMetrics({ comparison }: { comparison: FrameworkComparison }) {
  const metrics = comparison.metrics;
  const gold = metrics.gold_relationships;
  const sample = `${gold} NIST OLIR relationship${gold === 1 ? "" : "s"}`;
  const weakRecall = metrics.recall < 0.5;
  const unmatched = metrics.false_negative;

  return (
    <section className="rd-compare-metrics" aria-label="Measured comparison quality">
      <div className="rd-code-metrics">
        <article>
          <small>Precision vs NIST OLIR</small>
          <b>{ratio(metrics.precision)}</b>
          <em className="rd-metric-note">Scored against {sample}</em>
        </article>
        <article data-tone={weakRecall ? "warning" : undefined}>
          <small>Recall vs NIST OLIR</small>
          <b>{ratio(metrics.recall)}</b>
          <em className="rd-metric-note">Scored against {sample}</em>
        </article>
        <article>
          <small>True positive</small>
          <b>{metrics.true_positive}</b>
        </article>
        <article>
          <small>False positive</small>
          <b>{metrics.false_positive}</b>
        </article>
        <article>
          <small>False negative</small>
          <b>{metrics.false_negative}</b>
        </article>
        <article>
          <small>Gold relationships</small>
          <b>{gold}</b>
        </article>
        <article>
          <small>Unclear matches</small>
          <b>{metrics.unclear_count}</b>
        </article>
      </div>

      <p className={`rd-recall-note${weakRecall ? " rd-recall-note--weak" : ""}`}>
        {gold === 0 ? (
          "No gold relationships were available to score recall, so the ratio is shown as reported."
        ) : weakRecall ? (
          <>
            <b>Recall is low, and it is shown as measured.</b> {unmatched} of {gold} gold
            relationships were not matched, so treat this list as a candidate set. Review the
            unclear, added, and changed rows rather than relying on the ratio alone.
          </>
        ) : (
          <>
            Recall matched {gold - unmatched} of {gold} gold relationships; {unmatched} were not
            matched.
          </>
        )}
      </p>
    </section>
  );
}
