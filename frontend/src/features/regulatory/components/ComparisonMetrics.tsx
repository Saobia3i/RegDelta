import { useState, type ReactNode } from "react";
import { AlertTriangleIcon, Card, ChartCard } from "../../../components";
import { Gauge } from "../../../charts";
import { comparisonOutcomeSentence, outcomeSegments, ratioPercent } from "../dashboardHelpers";
import type { FrameworkComparison } from "../types";

function useTip() {
  const [tip, setTip] = useState<{ x: number; y: number; body: ReactNode } | null>(null);
  const show = (e: React.MouseEvent | React.FocusEvent, body: ReactNode) => {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const parent = target.closest(".rd-chart-tip-wrap")?.getBoundingClientRect();
    if (parent) {
      setTip({ x: rect.left - parent.left + rect.width / 2, y: rect.top - parent.top, body });
    } else {
      setTip({ x: 8, y: 8, body });
    }
  };
  return { tip, show, hide: () => setTip(null) };
}

function TipLayer({ tip }: { tip: { x: number; y: number; body: ReactNode } | null }) {
  if (!tip) return null;
  return (
    <div className="rd-chart-tooltip" style={{ left: tip.x, top: tip.y }} role="status">
      {tip.body}
    </div>
  );
}

export function ComparisonMetrics({ comparison }: { comparison: FrameworkComparison }) {
  const metrics = comparison.metrics;
  const gold = metrics.gold_relationships;
  const weakRecall = metrics.recall < 0.5;
  const unmatched = metrics.false_negative;
  const seg = outcomeSegments(metrics);
  const t = useTip();
  const matchedPct = gold > 0 ? (seg.matched / gold) * 100 : 0;
  const missedPct = gold > 0 ? (seg.missed / gold) * 100 : 0;

  return (
    <section className="rd-compare-metrics" aria-label="Measured comparison quality">
      <div className="rd-dash-grid rd-dash-grid--2">
        <ChartCard
          title="Precision"
          summary={`Precision ${ratioPercent(metrics.precision)} (${metrics.true_positive} true positive, ${metrics.false_positive} false positive).`}
          sampleNote={`Scored against ${gold} NIST OLIR relationships. Method: code comparison against NIST OLIR gold set.`}
          tableHeaders={["Metric", "Value"]}
          tableRows={[["Precision", ratioPercent(metrics.precision)], ["True positive", metrics.true_positive], ["False positive", metrics.false_positive], ["Predicted relationships", metrics.predicted_relationships], ["Gold relationships (N)", gold]]}
        >
          <Gauge
            score={metrics.precision * 100}
            rating={metrics.precision >= 0.7 ? "Good" : metrics.precision >= 0.4 ? "At risk" : "Low"}
            valueLabel={ratioPercent(metrics.precision)}
            ariaLabel={`Precision ${ratioPercent(metrics.precision)}`}
            note={`Scored against ${gold} NIST OLIR relationships`}
            color={metrics.precision >= 0.7 ? "var(--status-found)" : "var(--status-missing)"}
          />
        </ChartCard>

        <ChartCard
          title="Recall"
          summary={`Recall ${ratioPercent(metrics.recall)} (${metrics.true_positive} of ${gold} gold relationships matched).`}
          sampleNote={`Scored against ${gold} NIST OLIR relationships. Method: code comparison against NIST OLIR gold set.`}
          tableHeaders={["Metric", "Value"]}
          tableRows={[["Recall", ratioPercent(metrics.recall)], ["True positive (matched)", metrics.true_positive], ["False negative (missed)", metrics.false_negative], ["Gold relationships (N)", gold]]}
        >
          <div>
            <Gauge
              score={metrics.recall * 100}
              rating={metrics.recall >= 0.7 ? "Good" : metrics.recall >= 0.5 ? "At risk" : "Low"}
              valueLabel={ratioPercent(metrics.recall)}
              ariaLabel={`Recall ${ratioPercent(metrics.recall)}`}
              note={`Scored against ${gold} NIST OLIR relationships`}
              color={metrics.recall >= 0.5 ? "var(--status-found)" : "var(--status-missing)"}
            />
            {weakRecall && (
              <div className="rd-low-recall" role="status">
                <AlertTriangleIcon size={16} />
                <span>
                  <b>Recall is low (measured).</b> {unmatched} of {gold} gold relationships were not matched. Treat results as a candidate set and review unclear/changed rows.
                </span>
              </div>
            )}
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="Outcome over gold set"
        summary={comparisonOutcomeSentence(metrics)}
        sampleNote={`Gold set size: ${gold} NIST OLIR relationships. Matched = true positive; Missed = false negative. False positives are reported separately.`}
        tableHeaders={["Outcome", "Count"]}
        tableRows={[["Matched (true positive)", metrics.true_positive], ["Missed (false negative)", metrics.false_negative], ["Reported but not in NIST's list (false positive)", metrics.false_positive], ["Gold relationships (N)", gold]]}
      >
        <div className="rd-outcome-block">
          <div className="rd-chart-tip-wrap rd-outcome-wrap">
            <div className="rd-outcome-bar" aria-label="Outcome over gold relationship set" role="img">
              <div
                className="rd-outcome-seg rd-outcome-seg--matched"
                style={{ width: `${matchedPct}%` }}
                tabIndex={0}
                aria-label={`Matched (true positive): ${seg.matched}`}
                onMouseMove={(e) => t.show(e, <><b>Matched (true positive)</b> · {seg.matched} of {gold}</>)}
                onMouseLeave={t.hide}
                onFocus={(e) => t.show(e, <><b>Matched (true positive)</b> · {seg.matched} of {gold}</>)}
                onBlur={t.hide}
              >
                {seg.matched > 0 && <span>{seg.matched}</span>}
              </div>
              <div
                className="rd-outcome-seg rd-outcome-seg--missed"
                style={{ width: `${missedPct}%` }}
                tabIndex={0}
                aria-label={`Missed (false negative): ${seg.missed}`}
                onMouseMove={(e) => t.show(e, <><b>Missed (false negative)</b> · {seg.missed} of {gold}</>)}
                onMouseLeave={t.hide}
                onFocus={(e) => t.show(e, <><b>Missed (false negative)</b> · {seg.missed} of {gold}</>)}
                onBlur={t.hide}
              >
                {seg.missed > 0 && <span>{seg.missed}</span>}
              </div>
            </div>
            <TipLayer tip={t.tip} />
          </div>
          <div className="rd-outcome-legend">
            <span className="rd-outcome-legend-item"><i style={{ background: "var(--status-found)" }} />Matched (true positive) <b>{seg.matched}</b></span>
            <span className="rd-outcome-legend-item"><i style={{ background: "var(--status-missing)" }} />Missed (false negative) <b>{seg.missed}</b></span>
          </div>
          <p className="rd-outcome-sentence">{comparisonOutcomeSentence(metrics)}</p>
          <div className="rd-fp-marker" aria-label={`Reported but not in NIST's list (false positive): ${seg.reportedNotInGold}`}>
            <span className="rd-fp-marker__label">Reported but not in NIST&apos;s list (false positive)</span>
            <span className="rd-fp-marker__value">{seg.reportedNotInGold}</span>
            <span className="rd-fp-marker__note">Counted separately; not part of the {gold} gold relationships.</span>
          </div>
        </div>
      </ChartCard>

      <Card title="Exact comparison numbers">
        <div className="rd-table-wrap">
          <table className="rd-table">
            <thead>
              <tr><th>Metric</th><th>Value</th><th>Note</th></tr>
            </thead>
            <tbody>
              <tr><td>Precision</td><td>{ratioPercent(metrics.precision)}</td><td>Scored against {gold} NIST OLIR relationships</td></tr>
              <tr><td>Recall</td><td>{ratioPercent(metrics.recall)}</td><td>Scored against {gold} NIST OLIR relationships</td></tr>
              <tr><td>True positive</td><td>{metrics.true_positive}</td><td>Matched gold relationships</td></tr>
              <tr><td>False positive</td><td>{metrics.false_positive}</td><td>Reported but not in NIST&apos;s list</td></tr>
              <tr><td>False negative</td><td>{metrics.false_negative}</td><td>Missed gold relationships</td></tr>
              <tr><td>Predicted relationships</td><td>{metrics.predicted_relationships}</td><td>Code/model predicted set size</td></tr>
              <tr><td>Gold relationships (N)</td><td>{gold}</td><td>NIST OLIR gold set</td></tr>
              <tr><td>Unclear matches</td><td>{metrics.unclear_count}</td><td>Flagged unclear by comparison</td></tr>
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}
