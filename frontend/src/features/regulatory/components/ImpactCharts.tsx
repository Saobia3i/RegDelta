import { useEffect, useMemo, useRef } from "react";
import * as echarts from "echarts/core";
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";
import { ChartCard } from "../../../components";
import { useChartPalette } from "../../../chartTokens";
import {
  CHANGE_TYPE_ORDER,
  IMPACT_LABELS,
  IMPACT_ORDER,
  REVIEW_LABELS,
  REVIEW_ORDER,
  changeTypeLabel,
} from "../helpers";
import type { FindingRecord } from "../types";

echarts.use([BarChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

function Chart({ option, label }: { option: EChartsOption; label: string }) {
  const element = useRef<HTMLDivElement>(null);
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
  return <div ref={element} role="img" aria-label={label} className="rd-impact-chart" />;
}

function orderedTypes(findings: FindingRecord[]): string[] {
  const present = [...new Set(findings.map((finding) => finding.change_type.toLowerCase()))];
  return present.sort((a, b) => {
    const ai = CHANGE_TYPE_ORDER.indexOf(a);
    const bi = CHANGE_TYPE_ORDER.indexOf(b);
    if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    return a.localeCompare(b);
  });
}

export default function ImpactCharts({ findings }: { findings: FindingRecord[] }) {
  const palette = useChartPalette();
  const types = useMemo(() => orderedTypes(findings), [findings]);

  const counts = useMemo(() => {
    const table = new Map<string, number>();
    findings.forEach((finding) => {
      const key = `${finding.change_type.toLowerCase()}::${finding.impact_status}`;
      table.set(key, (table.get(key) || 0) + 1);
    });
    return table;
  }, [findings]);

  const statusTotals = IMPACT_ORDER.map((status) =>
    findings.filter((finding) => finding.impact_status === status).length
  );
  const topStatus = IMPACT_ORDER[statusTotals.indexOf(Math.max(...statusTotals))];
  const reviewCounts = REVIEW_ORDER.map(
    (state) => findings.filter((finding) => finding.review_state === state).length
  );
  const topType = orderedTypes(findings)[0];

  const stackedOption = useMemo<EChartsOption>(() => {
    const colors = [palette.accent, palette.info, palette.success, palette.code, palette.muted];
    return {
      animation: false,
      grid: { left: 42, right: 18, top: 26, bottom: 30 },
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      legend: { top: 0, textStyle: { color: palette.muted, fontSize: 11 } },
      xAxis: {
        type: "category",
        data: IMPACT_ORDER.map((status) => IMPACT_LABELS[status]),
        axisLabel: { color: palette.muted, interval: 0, fontSize: 10 },
        axisTick: { show: false },
        axisLine: { lineStyle: { color: palette.line } },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        axisLabel: { color: palette.muted },
        splitLine: { lineStyle: { color: palette.line } },
      },
      series: types.map((type, index) => ({
        name: changeTypeLabel(type),
        type: "bar" as const,
        stack: "impact",
        barMaxWidth: 46,
        itemStyle: { color: colors[index % colors.length] },
        data: IMPACT_ORDER.map((status) => counts.get(`${type}::${status}`) || 0),
      })),
    };
  }, [counts, palette, types]);

  const reviewOption = useMemo<EChartsOption>(
    () => ({
      animation: false,
      grid: { left: 96, right: 30, top: 8, bottom: 18 },
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      xAxis: {
        type: "value",
        minInterval: 1,
        axisLabel: { color: palette.muted },
        splitLine: { lineStyle: { color: palette.line } },
      },
      yAxis: {
        type: "category",
        data: REVIEW_ORDER.map((state) => REVIEW_LABELS[state]),
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { color: palette.muted, width: 105, overflow: "truncate" },
      },
      series: [
        {
          type: "bar",
          data: reviewCounts,
          barMaxWidth: 26,
          itemStyle: { color: palette.info, borderRadius: [0, 5, 5, 0] },
          label: { show: true, position: "right", color: palette.text },
        },
      ],
    }),
    [palette, reviewCounts]
  );

  const approvedOrEdited = reviewCounts[1] + reviewCounts[2];

  return (
    <div className="rd-overview-charts">
      <ChartCard
        title="Findings by impact status"
        summary={`${findings.length} finding${findings.length === 1 ? "" : "s"} across ${
          types.length
        } change type${types.length === 1 ? "" : "s"}. Largest change type: ${
          topType ? changeTypeLabel(topType) : "—"
        }. Most common status: ${topStatus ? IMPACT_LABELS[topStatus] : "—"}.`}
        tableHeaders={["Change type", ...IMPACT_ORDER.map((status) => IMPACT_LABELS[status])]}
        tableRows={types.map((type) => [
          changeTypeLabel(type),
          ...IMPACT_ORDER.map((status) => counts.get(`${type}::${status}`) || 0),
        ])}
      >
        <Chart option={stackedOption} label="Findings stacked by change type across impact statuses" />
      </ChartCard>

      <ChartCard
        title="Review state"
        summary={`${approvedOrEdited} approved or edited, ${reviewCounts[0]} awaiting review, ${reviewCounts[3]} rejected.`}
        tableHeaders={["Review state", "Count"]}
        tableRows={REVIEW_ORDER.map((state, index) => [REVIEW_LABELS[state], reviewCounts[index]])}
      >
        <Chart option={reviewOption} label="Persisted finding counts by review state" />
      </ChartCard>
    </div>
  );
}
