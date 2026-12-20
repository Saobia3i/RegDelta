import { useState, type ReactNode } from "react";
import { AlertTriangleIcon, Card, ChartCard, EmptyState } from "../../../components";
import { Gauge } from "../../../charts";
import nistReference from "../../../data/nistRegulatoryData.json";
import {
  binSimilarities,
  changeTypeCounts,
  classificationCounts,
  comparisonOutcomeSentence,
  hasUnclearItems,
  outcomeSegments,
  ratioPercent,
} from "../dashboardHelpers";
import { countBy, IMPACT_LABELS, IMPACT_ORDER, REVIEW_LABELS, REVIEW_ORDER } from "../helpers";
import type { FindingRecord, FrameworkComparison, ImpactStatus, ReviewState } from "../types";

interface OverviewChartsProps {
  comparison: FrameworkComparison | null;
  findings: FindingRecord[];
  analysisQuality?: { verified_quotes: number; total_quotes: number; quote_verify_rate: number } | null;
  onNavigate: (tab: string) => void;
}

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

function HBarRow({
  label,
  value,
  max,
  color,
  note,
  onShow,
  onHide,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  note?: string;
  onShow: (e: React.MouseEvent | React.FocusEvent, body: ReactNode) => void;
  onHide: () => void;
}) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const body = (
    <>
      <b>{label}</b> · {value}
      {note ? <><br /><span className="muted">{note}</span></> : null}
    </>
  );
  return (
    <div className="rd-hbar-row">
      <div className="rd-hbar-label" title={label}>{label}</div>
      <div className="rd-hbar-track">
        <div
          className="rd-hbar-fill"
          style={{ width: `${pct}%`, background: color }}
          tabIndex={0}
          role="img"
          aria-label={`${label}: ${value}`}
          onMouseMove={(e) => onShow(e, body)}
          onMouseLeave={onHide}
          onFocus={(e) => onShow(e, body)}
          onBlur={onHide}
        />
      </div>
      <div className="rd-hbar-value">{value}</div>
    </div>
  );
}

function OutcomeBar({ comparison }: { comparison: FrameworkComparison }) {
  const t = useTip();
  const seg = outcomeSegments(comparison.metrics);
  const gold = seg.goldRelationships;
  const matchedPct = gold > 0 ? (seg.matched / gold) * 100 : 0;
  const missedPct = gold > 0 ? (seg.missed / gold) * 100 : 0;
  return (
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
      <p className="rd-outcome-sentence">{comparisonOutcomeSentence(comparison.metrics)}</p>
      <div className="rd-fp-marker" aria-label={`Reported but not in NIST's list (false positive): ${seg.reportedNotInGold}`}>
        <span className="rd-fp-marker__label">Reported but not in NIST&apos;s list (false positive)</span>
        <span className="rd-fp-marker__value">{seg.reportedNotInGold}</span>
        <span className="rd-fp-marker__note">Counted separately; not part of the {gold} gold relationships.</span>
      </div>
    </div>
  );
}

function SimilarityHistogram({ comparison }: { comparison: FrameworkComparison }) {
  const t = useTip();
  const bins = binSimilarities(comparison.changes);
  const max = Math.max(1, ...bins.map((b) => b.total));
  const hasUnclear = hasUnclearItems(comparison.changes);
  // No numeric threshold is available in the comparison response; use the per-item unclear flag only.
  const thresholdLabel = "flagged unclear by the comparison";
  return (
    <div className="rd-chart-tip-wrap">
      <div className="rd-histogram" role="img" aria-label="Similarity histogram in 0.1 bins">
        {bins.map((bin) => {
          const pct = (bin.total / max) * 100;
          const unclearPct = bin.total > 0 ? (bin.unclear / bin.total) * 100 : 0;
          const isUnclearBin = bin.unclear > 0;
          return (
            <div key={bin.label} className="rd-hist-col">
              <div className="rd-hist-bar-wrap">
                <div
                  className={`rd-hist-bar ${isUnclearBin ? "rd-hist-bar--unclear" : ""}`}
                  style={{ height: `${pct}%` }}
                  tabIndex={0}
                  aria-label={`${bin.label}: ${bin.total} changes${bin.unclear ? `, ${bin.unclear} flagged unclear` : ""}`}
                  onMouseMove={(e) => t.show(e, <><b>{bin.label}</b> · {bin.total} change{bin.total === 1 ? "" : "s"}{bin.unclear ? <><br />Flagged unclear: {bin.unclear}</> : null}</>)}
                  onMouseLeave={t.hide}
                  onFocus={(e) => t.show(e, <><b>{bin.label}</b> · {bin.total} change{bin.total === 1 ? "" : "s"}{bin.unclear ? <><br />Flagged unclear: {bin.unclear}</> : null}</>)}
                  onBlur={t.hide}
                >
                  {bin.unclear > 0 && <div className="rd-hist-unclear" style={{ height: `${unclearPct}%` }} />}
                </div>
              </div>
              <div className="rd-hist-label">{bin.label}</div>
              <div className="rd-hist-count">{bin.total}</div>
            </div>
          );
        })}
      </div>
      <div className="rd-hist-notes">
        <span className="rd-outcome-legend-item"><i style={{ background: "var(--series-1)" }} />Changes in bin</span>
        {hasUnclear ? <span className="rd-outcome-legend-item"><i style={{ background: "var(--status-review)" }} />Flagged unclear by the comparison (per-item flag)</span> : <span className="rd-outcome-legend-item"><i style={{ background: "var(--border-strong)" }} />No items flagged unclear</span>}
        <span className="rd-hist-threshold">Threshold: {thresholdLabel}</span>
      </div>
      <TipLayer tip={t.tip} />
    </div>
  );
}

function ClassificationStack({ comparison }: { comparison: FrameworkComparison }) {
  const counts = classificationCounts(comparison.changes);
  const total = counts.reduce((s, c) => s + c.count, 0) || 1;
  const code = counts.find((c) => c.source === "code")?.count ?? 0;
  const model = counts.find((c) => c.source === "model")?.count ?? 0;
  const t = useTip();
  return (
    <div className="rd-chart-tip-wrap">
      <div className="rd-class-stack" role="img" aria-label="Classified by Code versus AI model">
        <div
          className="rd-class-seg rd-class-seg--code"
          style={{ width: `${(code / total) * 100}%` }}
          tabIndex={0}
          aria-label={`Code: ${code}`}
          onMouseMove={(e) => t.show(e, <><b>Code</b> · {code}</>)}
          onMouseLeave={t.hide}
          onFocus={(e) => t.show(e, <><b>Code</b> · {code}</>)}
          onBlur={t.hide}
        >{code > 0 ? <span>Code {code}</span> : null}</div>
        <div
          className="rd-class-seg rd-class-seg--model"
          style={{ width: `${(model / total) * 100}%` }}
          tabIndex={0}
          aria-label={`AI model: ${model}`}
          onMouseMove={(e) => t.show(e, <><b>AI model</b> · {model}</>)}
          onMouseLeave={t.hide}
          onFocus={(e) => t.show(e, <><b>AI model</b> · {model}</>)}
          onBlur={t.hide}
        >{model > 0 ? <span>AI model {model}</span> : null}</div>
      </div>
      <div className="rd-outcome-legend">
        <span className="rd-outcome-legend-item"><i style={{ background: "var(--actor-code)" }} />Code <b>{code}</b></span>
        <span className="rd-outcome-legend-item"><i style={{ background: "var(--actor-ai)" }} />AI model <b>{model}</b></span>
      </div>
      <TipLayer tip={t.tip} />
    </div>
  );
}

function ChangeTypeBars({ comparison }: { comparison: FrameworkComparison }) {
  const t = useTip();
  const counts = changeTypeCounts(comparison.changes);
  const max = Math.max(1, ...counts.map((c) => c.total));
  return (
    <div className="rd-chart-tip-wrap">
      <div className="rd-funnel">
        {counts.map((c) => (
          <HBarRow
            key={c.type}
            label={c.label}
            value={c.total}
            max={max}
            color={c.type === "reworded" ? "var(--actor-code)" : "var(--series-1)"}
            note={c.type === "reworded" ? "No action" : undefined}
            onShow={t.show}
            onHide={t.hide}
          />
        ))}
      </div>
      <TipLayer tip={t.tip} />
    </div>
  );
}

function ReviewFunnel({ findings }: { findings: FindingRecord[] }) {
  const counts = countBy(findings, (f) => f.review_state);
  const items = REVIEW_ORDER.map((state: ReviewState) => ({ label: REVIEW_LABELS[state], value: counts[state] || 0, state }));
  const max = Math.max(1, ...items.map((i) => i.value));
  const t = useTip();
  const colorFor = (state: ReviewState) => {
    if (state === "approved" || state === "edited") return "var(--status-found)";
    if (state === "rejected") return "var(--status-conflict)";
    return "var(--status-review)";
  };
  return (
    <div className="rd-chart-tip-wrap">
      <div className="rd-funnel" aria-label="Review funnel">
        {items.map((item) => (
          <HBarRow key={item.state} label={item.label} value={item.value} max={max} color={colorFor(item.state)} onShow={t.show} onHide={t.hide} />
        ))}
      </div>
      <TipLayer tip={t.tip} />
    </div>
  );
}

function impactMatrixGroups(findings: FindingRecord[]) {
  const byType = new Map<string, Record<string, number>>();
  for (const finding of findings) {
    const type = finding.change_type.toLowerCase();
    const row = byType.get(type) || {};
    row[finding.impact_status] = (row[finding.impact_status] || 0) + 1;
    byType.set(type, row);
  }
  return [...byType.entries()]
    .sort((a, b) => {
      const ta = Object.values(a[1]).reduce((s, n) => s + n, 0);
      const tb = Object.values(b[1]).reduce((s, n) => s + n, 0);
      return tb - ta || a[0].localeCompare(b[0]);
    })
    .map(([type, counts]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      cells: (IMPACT_ORDER as ImpactStatus[]).flatMap((status) =>
        Array.from({ length: counts[status] || 0 }, (_, i) => ({
          code: `${type}-${status}-${i}`,
          title: `${type} · ${IMPACT_LABELS[status]}`,
          status,
        })),
      ),
    }))
    .filter((g) => g.cells.length > 0);
}

const IMPACT_STATUS_META: Record<string, { label: string; color: string; icon: string }> = {
  evidence_found: { label: IMPACT_LABELS.evidence_found, color: "var(--status-found)", icon: "✓" },
  evidence_missing: { label: IMPACT_LABELS.evidence_missing, color: "var(--status-missing)", icon: "!" },
  conflict: { label: IMPACT_LABELS.conflict, color: "var(--status-conflict)", icon: "×" },
  needs_human_review: { label: IMPACT_LABELS.needs_human_review, color: "var(--status-review)", icon: "?" },
};

function ImpactMatrix({ findings }: { findings: FindingRecord[] }) {
  const t = useTip();
  const groups = impactMatrixGroups(findings);
  const total = findings.length;
  return (
    <div className="rd-chart-tip-wrap">
      <div className="chart">
        {groups.map((g) => (
          <div key={g.name} style={{ marginBottom: 10 }}>
            <div className="small muted" style={{ marginBottom: 4 }}>{g.name} <span className="faint">({g.cells.length})</span></div>
            <div className="matrix">
              {g.cells.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className="cell rd-matrix-cell-btn"
                  style={{ background: IMPACT_STATUS_META[c.status]?.color }}
                  aria-label={`${c.title}`}
                  onMouseMove={(e) => t.show(e, <><b>{c.title}</b></>)}
                  onMouseLeave={t.hide}
                  onFocus={(e) => t.show(e, <><b>{c.title}</b></>)}
                  onBlur={t.hide}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="legend">
        {(IMPACT_ORDER as ImpactStatus[]).map((k) => {
          const meta = IMPACT_STATUS_META[k];
          const count = findings.filter((f) => f.impact_status === k).length;
          return <span key={k}><i style={{ background: meta.color }} />{meta.icon} {meta.label} <b style={{ color: "var(--ink)" }}>{count}</b></span>;
        })}
      </div>
      <div className="small muted" style={{ marginTop: 8 }}>Sample size: {total} finding{total === 1 ? "" : "s"} (this workspace).</div>
      <TipLayer tip={t.tip} />
    </div>
  );
}

function VerifyGauge({ analysisQuality, impactVerifyRate }: { analysisQuality?: { verified_quotes: number; total_quotes: number; quote_verify_rate: number } | null; impactVerifyRate: number | null }) {
  // Prefer analysis quality checks (real verified/total). Fall back to impact verify rate with its source labeled by caller.
  if (analysisQuality && analysisQuality.total_quotes > 0) {
    const pct = Math.round(analysisQuality.quote_verify_rate * 100);
    return (
      <div>
        <Gauge
          score={pct}
          rating={pct >= 90 ? "Good" : pct >= 70 ? "At risk" : "Low"}
          valueLabel={`${pct}%`}
          ariaLabel={`Citation verification ${pct} percent`}
          note={`${analysisQuality.verified_quotes} of ${analysisQuality.total_quotes} quotes verified`}
          color={pct >= 90 ? "var(--status-found)" : pct >= 70 ? "var(--status-missing)" : "var(--status-conflict)"}
        />
        <p className="small muted" style={{ textAlign: "center", marginTop: 8 }}>Source: last document analysis quality checks (this session).</p>
      </div>
    );
  }
  if (impactVerifyRate != null) {
    const pct = Math.round(impactVerifyRate * 100);
    return (
      <div>
        <Gauge
          score={pct}
          rating={pct >= 90 ? "Good" : pct >= 70 ? "At risk" : "Low"}
          valueLabel={`${pct}%`}
          ariaLabel={`Citation verification ${pct} percent`}
          note="Verified quote rate from impact run"
          color={pct >= 90 ? "var(--status-found)" : pct >= 70 ? "var(--status-missing)" : "var(--status-conflict)"}
        />
        <p className="small muted" style={{ textAlign: "center", marginTop: 8 }}>Source: last policy impact mapping run (this session).</p>
      </div>
    );
  }
  return <EmptyState message="No citation verification data in this session." actionLabel="Go to Summary" onAction={() => {}} />;
}

export default function OverviewCharts({ comparison, findings, analysisQuality, onNavigate }: OverviewChartsProps) {
  const changes = comparison?.changes ?? [];
  const changeCounts = changeTypeCounts(changes);
  const totalChanges = changes.length;
  const rewordedCount = changeCounts.find((c) => c.type === "reworded")?.total ?? 0;
  const actionableCount = totalChanges - rewordedCount;
  const bins = binSimilarities(changes);
  const classCounts = classificationCounts(changes);
  const hasFindings = findings.length > 0;
  const findingCapNote = findings.length === 100 ? "Showing the first 100 findings." : null;

  const ref = nistReference.metrics;
  const refMethod = ref.label;
  const refSample = ref.sampleSize;
  const refGold = ref.goldRelationships;
  const refDetailMethod = (ref as { method?: string }).method ?? "Not reported";
  const refThreshold = (ref as { threshold?: number }).threshold;

  return (
    <div className="rd-dashboard">
      <section className="rd-dashboard-section">
        <div className="rd-section-head">
          <h2>How accurate is the comparison?</h2>
          <p className="muted">Measured against NIST OLIR relationships. No invented numbers.</p>
        </div>
        {!comparison ? (
          <Card>
            <EmptyState message="No comparison has run in this session. Run a comparison to see accuracy measurements." actionLabel="Go to Compare" onAction={() => onNavigate("compare")} />
          </Card>
        ) : (
          <div className="rd-dash-grid rd-dash-grid--2">
            <ChartCard
              title="Precision"
              summary={`Precision ${ratioPercent(comparison.metrics.precision)} (${comparison.metrics.true_positive} true positive, ${comparison.metrics.false_positive} false positive).`}
              sampleNote={`Scored against ${comparison.metrics.gold_relationships} NIST OLIR relationships. Method: code comparison against NIST OLIR gold set.`}
              tableHeaders={["Metric", "Value"]}
              tableRows={[["Precision", ratioPercent(comparison.metrics.precision)], ["True positive", comparison.metrics.true_positive], ["False positive", comparison.metrics.false_positive], ["Predicted relationships", comparison.metrics.predicted_relationships], ["Gold relationships (N)", comparison.metrics.gold_relationships]]}
            >
              <Gauge score={comparison.metrics.precision * 100} rating={comparison.metrics.precision >= 0.7 ? "Good" : comparison.metrics.precision >= 0.4 ? "At risk" : "Low"} valueLabel={ratioPercent(comparison.metrics.precision)} ariaLabel={`Precision ${ratioPercent(comparison.metrics.precision)}`} note={`Scored against ${comparison.metrics.gold_relationships} NIST OLIR relationships`} color={comparison.metrics.precision >= 0.7 ? "var(--status-found)" : "var(--status-missing)"} />
            </ChartCard>

            <ChartCard
              title="Recall"
              summary={`Recall ${ratioPercent(comparison.metrics.recall)} (${comparison.metrics.true_positive} of ${comparison.metrics.gold_relationships} gold relationships matched).`}
              sampleNote={`Scored against ${comparison.metrics.gold_relationships} NIST OLIR relationships. Method: code comparison against NIST OLIR gold set.`}
              tableHeaders={["Metric", "Value"]}
              tableRows={[["Recall", ratioPercent(comparison.metrics.recall)], ["True positive (matched)", comparison.metrics.true_positive], ["False negative (missed)", comparison.metrics.false_negative], ["Gold relationships (N)", comparison.metrics.gold_relationships]]}
            >
              <div>
                <Gauge score={comparison.metrics.recall * 100} rating={comparison.metrics.recall >= 0.7 ? "Good" : comparison.metrics.recall >= 0.5 ? "At risk" : "Low"} valueLabel={ratioPercent(comparison.metrics.recall)} ariaLabel={`Recall ${ratioPercent(comparison.metrics.recall)}`} note={`Scored against ${comparison.metrics.gold_relationships} NIST OLIR relationships`} color={comparison.metrics.recall >= 0.5 ? "var(--status-found)" : "var(--status-missing)"} />
                {comparison.metrics.recall < 0.5 && (
                  <div className="rd-low-recall" role="status">
                    <AlertTriangleIcon size={16} />
                    <span><b>Recall is low (measured).</b> {comparison.metrics.false_negative} of {comparison.metrics.gold_relationships} gold relationships were not matched. Treat results as a candidate set and review unclear/changed rows.</span>
                  </div>
                )}
              </div>
            </ChartCard>

            <ChartCard
              title="Outcome over gold set"
              summary={comparisonOutcomeSentence(comparison.metrics)}
              sampleNote={`Gold set size: ${comparison.metrics.gold_relationships} NIST OLIR relationships. Matched = true positive; Missed = false negative. False positives are reported separately.`}
              tableHeaders={["Outcome", "Count"]}
              tableRows={[["Matched (true positive)", comparison.metrics.true_positive], ["Missed (false negative)", comparison.metrics.false_negative], ["Reported but not in NIST's list (false positive)", comparison.metrics.false_positive], ["Gold relationships (N)", comparison.metrics.gold_relationships]]}
            >
              <OutcomeBar comparison={comparison} />
            </ChartCard>

            <ChartCard
              title="Reference baseline (lexical)"
              summary={refMethod}
              sampleNote={`Sample size: ${refSample.toLocaleString()} pairs. Gold relationships: ${refGold}. This card is static reference data and is not merged with uploaded-file metrics.`}
              tableHeaders={["Metric", "Value"]}
              tableRows={[
                ["Label", refMethod],
                ["Method", refDetailMethod],
                ["Threshold", refThreshold == null ? "Not reported" : String(refThreshold)],
                ["Sample size (pairs)", refSample],
                ["Gold relationships", refGold],
                ["Predicted relationships", ref.predictedRelationships],
                ["True positive", ref.truePositive],
                ["False positive", ref.falsePositive],
                ["False negative", ref.falseNegative],
                ["Precision", ratioPercent(ref.precision)],
                ["Recall", ratioPercent(ref.recall)],
              ]}
            >
              <div className="rd-reference-baseline">
                <dl className="rd-ref-dl">
                  <div><dt>Method</dt><dd>{refDetailMethod}</dd></div>
                  <div><dt>Sample size</dt><dd>{refSample.toLocaleString()} pairs</dd></div>
                  <div><dt>Gold relationships</dt><dd>{refGold}</dd></div>
                  <div><dt>Precision</dt><dd>{ratioPercent(ref.precision)}</dd></div>
                  <div><dt>Recall</dt><dd>{ratioPercent(ref.recall)}</dd></div>
                </dl>
                <p className="rd-ref-note">Reference baseline only. Not combined with the uploaded PDF run.</p>
              </div>
            </ChartCard>
          </div>
        )}
      </section>

      <section className="rd-dashboard-section">
        <div className="rd-dash-grid rd-dash-grid--2">
          {comparison ? (
            <ChartCard
              title="Change types"
              summary={`${totalChanges} detected change${totalChanges === 1 ? "" : "s"} (${actionableCount} actionable, ${rewordedCount} reworded counted separately as “No action”).`}
              sampleNote={`Sample size: ${totalChanges} detected changes from the last comparison (this session).`}
              tableHeaders={["Change type", "Count", "Reworded (no action)"]}
              tableRows={changeCounts.map((c) => [c.label, c.total, c.reworded])}
            >
              <ChangeTypeBars comparison={comparison} />
            </ChartCard>
          ) : (
            <Card><EmptyState message="No comparison has run in this session, so there are no detected change types yet." actionLabel="Go to Compare" onAction={() => onNavigate("compare")} /></Card>
          )}

          {comparison ? (
            <ChartCard
              title="Similarity histogram"
              summary={`Similarity distribution across ${totalChanges} detected changes (0.1 bins). ${hasUnclearItems(changes) ? "Items flagged unclear by the comparison are shaded." : "No items flagged unclear."}`}
              sampleNote={`Sample size: ${totalChanges} detected changes. Unclear band uses the per-item unclear flag from comparison data; no numeric threshold is assumed.`}
              tableHeaders={["Bin", "Total", "Flagged unclear"]}
              tableRows={bins.map((b) => [b.label, b.total, b.unclear])}
            >
              <SimilarityHistogram comparison={comparison} />
            </ChartCard>
          ) : (
            <Card><EmptyState message="No comparison has run in this session, so there is no similarity distribution yet." actionLabel="Go to Compare" onAction={() => onNavigate("compare")} /></Card>
          )}

          {comparison ? (
            <ChartCard
              title="Classified by"
              summary={`${classCounts.find(c=>c.source==="code")?.count ?? 0} classified by Code, ${classCounts.find(c=>c.source==="model")?.count ?? 0} by AI model.`}
              sampleNote={`Sample size: ${totalChanges} detected changes. Source: comparison.changes[].classification_source.`}
              tableHeaders={["Source", "Count"]}
              tableRows={classCounts.map((c) => [c.label, c.count])}
            >
              <ClassificationStack comparison={comparison} />
            </ChartCard>
          ) : (
            <Card><EmptyState message="No comparison has run in this session." actionLabel="Go to Compare" onAction={() => onNavigate("compare")} /></Card>
          )}

          {hasFindings ? (
            <ChartCard
              title="Impact status by change type"
              summary={`${findings.length} finding${findings.length === 1 ? "" : "s"} across change types. ${findingCapNote ?? ""}`.trim()}
              sampleNote={`Sample size: ${findings.length} persisted findings (this workspace).${findingCapNote ? " " + findingCapNote : ""}`}
              tableHeaders={["Change type", "Evidence found", "Evidence missing", "Conflict", "Needs human review"]}
              tableRows={impactMatrixGroups(findings).map((g) => {
                // reconstruct counts by type name
                const type = g.name.toLowerCase();
                const typeFindings = findings.filter((f) => f.change_type.toLowerCase() === type);
                return [g.name, ...IMPACT_ORDER.map((s) => typeFindings.filter((f) => f.impact_status === s).length)];
              })}
            >
              <ImpactMatrix findings={findings} />
            </ChartCard>
          ) : (
            <Card><EmptyState message="No findings exist for this workspace yet. Run policy impact mapping to create them." actionLabel="Go to Impact" onAction={() => onNavigate("impact")} /></Card>
          )}

          {hasFindings ? (
            <ChartCard
              title="Review funnel"
              summary={`${countBy(findings, f=>f.review_state).approved || 0} approved, ${countBy(findings, f=>f.review_state).edited || 0} edited, ${countBy(findings, f=>f.review_state).draft || 0} awaiting review, ${countBy(findings, f=>f.review_state).rejected || 0} rejected.`}
              sampleNote={`Sample size: ${findings.length} persisted findings (this workspace).${findingCapNote ? " " + findingCapNote : ""}`}
              tableHeaders={["Review state", "Count"]}
              tableRows={REVIEW_ORDER.map((s) => [REVIEW_LABELS[s], countBy(findings, f=>f.review_state)[s] || 0])}
            >
              <ReviewFunnel findings={findings} />
            </ChartCard>
          ) : (
            <Card><EmptyState message="No review states exist yet. Findings appear here after policy impact mapping." actionLabel="Go to Impact" onAction={() => onNavigate("impact")} /></Card>
          )}

          <ChartCard
            title="Citation verification"
            summary={analysisQuality && analysisQuality.total_quotes > 0 ? `${analysisQuality.verified_quotes} of ${analysisQuality.total_quotes} quotes verified (${ratioPercent(analysisQuality.quote_verify_rate)}).` : "No citation verification data in this session."}
            sampleNote={analysisQuality && analysisQuality.total_quotes > 0 ? `Source: last document analysis quality checks (this session). Sample size: ${analysisQuality.total_quotes} quotes.` : "No analysis quality-check data available in this session."}
            tableHeaders={["Metric", "Value"]}
            tableRows={analysisQuality && analysisQuality.total_quotes > 0 ? [["Verified quotes", analysisQuality.verified_quotes], ["Total quotes", analysisQuality.total_quotes], ["Verify rate", ratioPercent(analysisQuality.quote_verify_rate)]] : [["Status", "No data"]]}
          >
            <VerifyGauge analysisQuality={analysisQuality ?? null} impactVerifyRate={null} />
          </ChartCard>
        </div>
      </section>
    </div>
  );
}
