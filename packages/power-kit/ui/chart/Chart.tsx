/**
 * @file Chart.tsx
 * @description A bar, line, pie or doughnut chart drawn by Chart.js, with a table of the same numbers for screen readers.
 */

import { Chart as ChartJs } from "chart.js";
import { useEffect, useRef } from "react";
import "../tokens.css";
import "./chart.css";
import { type ChartDataset, type ChartType, buildConfig, readPalette, registerChartParts } from "./chartConfig";

/** The props of a chart. */
export interface ChartProps {
  type: ChartType;
  labels: readonly string[];
  datasets: readonly ChartDataset[];
  /** What the chart shows, read out by screen readers. */
  ariaLabel: string;
  /** A title drawn above the chart. */
  title?: string;
  stacked?: boolean;
}

/** True when the user asked the system for less motion. */
function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * A chart. The size comes from the CSS (`--pp-chart-height`, default 280px). Give `labels` and
 * `datasets` a stable identity (`useMemo`): a new array redraws the numbers. A change of `type`,
 * `title` or `stacked` rebuilds the chart; the colours are `--pp-chart-1` ... `--pp-chart-6`.
 */
export function Chart({ type, labels, datasets, ariaLabel, title, stacked }: ChartProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chart = useRef<ChartJs | null>(null);
  const latest = useRef({ labels, datasets });

  useEffect(() => {
    latest.current = { labels, datasets };
  }, [labels, datasets]);

  useEffect(() => {
    if (!canvas.current) return undefined;
    registerChartParts();
    const config = buildConfig({
      type,
      title,
      stacked,
      ...latest.current,
      palette: readPalette(canvas.current),
      animate: !prefersReducedMotion(),
    });
    chart.current = new ChartJs(canvas.current, config);
    return () => {
      chart.current?.destroy();
      chart.current = null;
    };
  }, [type, title, stacked]);

  useEffect(() => {
    const live = chart.current;
    if (!live) return;
    const next = buildConfig({
      type,
      title,
      stacked,
      labels,
      datasets,
      palette: readPalette(live.canvas),
      animate: false,
    });
    live.data = next.data;
    live.update();
  }, [type, title, stacked, labels, datasets]);

  return (
    <div className="pp-chart">
      <canvas ref={canvas} role="img" aria-label={ariaLabel} />
      <table className="pp-visually-hidden">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col" />
            {datasets.map((set) => (
              <th scope="col" key={set.label}>
                {set.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, i) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {datasets.map((set) => (
                <td key={set.label}>{set.data[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
