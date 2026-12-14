import { useEffect, useMemo, useRef } from "react";
import * as echarts from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";
import { Card, ChartCard, EmptyState } from "../../../components";
import { useChartPalette } from "../../../chartTokens";
import { IMPACT_LABELS, countBy } from "../helpers";
import type { FindingRecord, FrameworkComparison, ImpactStatus, ReviewState } from "../types";

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

interface OverviewChartsProps {
  comparison: FrameworkComparison | null;
  findings: FindingRecord[];
  onNavigate: (tab: string) => void;
}

interface CountItem {
  label: string;
  value: number;
}

const IMPACT_ORDER: ImpactStatus[] = [
  "evidence_found",
  "evidence_missing",
  "conflict",
  "needs_human_review",
];

const REVIEW_ORDER: ReviewState[] = ["draft", "approved", "edited", "rejected"];

const REVIEW_LABELS: Record<ReviewState, string> = {
  draft: "Awaiting review",
  approved: "Approved",
  edited: "Edited",
  rejected: "Rejected",
};

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function CountBarChart({
  items,
  tone,
}: {
  items: CountItem[];
  tone: "accent" | "info" | "success";
}) {
  const palette = useChartPalette();
  const element = useRef<HTMLDivElement>(null);

  const option = useMemo<EChartsOption>(() => {
    const base = {
      animation: false,
      grid: { left: 112, right: 36, top: 8, bottom: 18, containLabel: false },
      tooltip: { trigger: "axis" as const, axisPointer: { type: "shadow" as const } },
      xAxis: {
        type: "value" as const,
        minInterval: 1,
        axisLabel: { color: palette.muted },
        splitLine: { lineStyle: { color: palette.line } },
      },
      yAxis: {
        type: "category" as const,
        data: items.map((item) => item.label),
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { color: palette.muted, width: 120, overflow: "truncate" as const },
      },
    };
    return {
      ...base,
      series: [
        {
          type: "bar",
          data: items.map((item) => item.value),
          barMaxWidth: 24,
          itemStyle: { color: palette[tone], borderRadius: [0, 5, 5, 0] },
          label: { show: true, position: "right", color: palette.text },
        },
      ],
    };
  }, [items, palette, tone]);

  useEffect(() => {
    if (!element.current) return;
    const chart = echarts.init(element.current, undefined, { renderer: "canvas" });
    chart.setOption(option);
    const resize = () => chart.resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element.current);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option]);

  return <div ref={element} role="img" aria-label="Counts by category" style={{ height: 210 }} />;
}

function topItem(items: CountItem[]): CountItem | null {
  return items.reduce<CountItem | null>(
    (best, item) => (!best || item.value > best.value ? item : best),
    null
  );
}

function EmptyChart({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <Card>
      <EmptyState message={message} actionLabel={actionLabel} onAction={onAction} />
    </Card>
  );
}

export default function OverviewCharts({ comparison, findings, onNavigate }: OverviewChartsProps) {
  const changeItems = useMemo<CountItem[]>(
    () =>
      comparison
        ? Object.entries(comparison.counts)
            .map(([label, value]) => ({ label: titleCase(label), value }))
            .sort((a, b) => b.value - a.value)
        : [],
    [comparison]
  );

  const impactCounts = useMemo(
    () => countBy(findings, (finding) => finding.impact_status),
    [findings]
  );
  const reviewCounts = useMemo(
    () => countBy(findings, (finding) => finding.review_state),
    [findings]
  );

  const impactItems = IMPACT_ORDER.map((status) => ({
    label: IMPACT_LABELS[status],
    value: impactCounts[status] || 0,
  }));
  const reviewItems = REVIEW_ORDER.map((state) => ({
    label: REVIEW_LABELS[state],
    value: reviewCounts[state] || 0,
  }));

  const changeTotal = changeItems.reduce((sum, item) => sum + item.value, 0);
  const changeTop = topItem(changeItems);
  const impactTop = topItem(impactItems);
  const reviewTop = topItem(reviewItems);
  const approvedOrEdited = (reviewCounts.approved || 0) + (reviewCounts.edited || 0);

  return (
    <div className="rd-overview-charts">
      {changeItems.length ? (
        <ChartCard
          title="Change types"
          summary={`${changeTotal} detected change${
            changeTotal === 1 ? "" : "s"
          } across ${changeItems.length} type${changeItems.length === 1 ? "" : "s"}. Largest: ${
            changeTop?.label ?? "—"
          } (${changeTop?.value ?? 0}).`}
          tableHeaders={["Change type", "Count"]}
          tableRows={changeItems.map((item) => [item.label, item.value])}
        >
          <CountBarChart items={changeItems} tone="accent" />
        </ChartCard>
      ) : (
        <EmptyChart
          message="No comparison has run in this session, so there are no detected change types yet."
          actionLabel="Go to Compare"
          onAction={() => onNavigate("compare")}
        />
      )}

      {findings.length ? (
        <ChartCard
          title="Impact status counts"
          summary={`${findings.length} persisted finding${
            findings.length === 1 ? "" : "s"
          }. Most common: ${impactTop?.label ?? "—"} (${impactTop?.value ?? 0}).`}
          tableHeaders={["Impact status", "Count"]}
          tableRows={impactItems.map((item) => [item.label, item.value])}
        >
          <CountBarChart items={impactItems} tone="info" />
        </ChartCard>
      ) : (
        <EmptyChart
          message="No findings exist for this workspace yet. Run policy impact mapping to create them."
          actionLabel="Go to Impact"
          onAction={() => onNavigate("impact")}
        />
      )}

      {findings.length ? (
        <ChartCard
          title="Review state counts"
          summary={`${approvedOrEdited} approved or edited, ${
            reviewCounts.draft || 0
          } awaiting review. Largest group: ${reviewTop?.label ?? "—"} (${
            reviewTop?.value ?? 0
          }).`}
          tableHeaders={["Review state", "Count"]}
          tableRows={reviewItems.map((item) => [item.label, item.value])}
        >
          <CountBarChart items={reviewItems} tone="success" />
        </ChartCard>
      ) : (
        <EmptyChart
          message="No review states exist yet. Findings appear here after policy impact mapping."
          actionLabel="Go to Impact"
          onAction={() => onNavigate("impact")}
        />
      )}
    </div>
  );
}
