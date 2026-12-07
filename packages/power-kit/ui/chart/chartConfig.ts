/**
 * @file chartConfig.ts
 * @description Chart.js is registered here (only the parts the kit uses) and the configuration of a chart is built.
 */

import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  type ChartConfiguration,
  Chart as ChartJs,
  DoughnutController,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PieController,
  PointElement,
  Tooltip,
} from "chart.js";

/**
 * Registers the parts of Chart.js the kit uses (safe to call again). It is a function, not a
 * statement at the top of the module, so a page that never draws a chart does not bundle Chart.js.
 */
export function registerChartParts(): void {
  ChartJs.register(
    ArcElement,
    BarController,
    BarElement,
    CategoryScale,
    DoughnutController,
    Legend,
    LinearScale,
    LineController,
    LineElement,
    PieController,
    PointElement,
    Tooltip,
  );
}

/** The kinds of chart. */
export type ChartType = "bar" | "line" | "pie" | "doughnut";

/** One series of numbers, one per label. */
export interface ChartDataset {
  label: string;
  data: readonly number[];
}

/** What `buildConfig` needs. */
export interface ChartOptions {
  type: ChartType;
  labels: readonly string[];
  datasets: readonly ChartDataset[];
  title?: string;
  /** Stack the bars or areas on top of each other (bar and line only). */
  stacked?: boolean;
  /** The colours, in order; they repeat when there are more series (or slices) than colours. */
  palette: readonly string[];
  /** False turns the animation off. */
  animate: boolean;
}

/** The colours `--pp-chart-1` ... `--pp-chart-6` as they are in effect on `element`. */
export function readPalette(element: Element): string[] {
  const style = getComputedStyle(element);
  const colours = [1, 2, 3, 4, 5, 6].map((n) => style.getPropertyValue(`--pp-chart-${n}`).trim());
  return colours.every(Boolean) ? colours : ["#0f6cbd", "#107c10", "#c19c00", "#a4262c", "#8764b8", "#038387"];
}

/** The i-th colour of the palette, starting over when it runs out. */
function colour(palette: readonly string[], i: number): string {
  return palette[i % palette.length];
}

/** The Chart.js configuration for a chart. Pie and doughnut colour each slice; the others each series. */
export function buildConfig({
  type,
  labels,
  datasets,
  title,
  stacked,
  palette,
  animate,
}: ChartOptions): ChartConfiguration {
  const round = type === "pie" || type === "doughnut";
  return {
    type,
    data: {
      labels: [...labels],
      datasets: datasets.map((set, i) => ({
        label: set.label,
        data: [...set.data],
        backgroundColor: round ? labels.map((_, n) => colour(palette, n)) : colour(palette, i),
        borderColor: round ? "#ffffff" : colour(palette, i),
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: animate ? undefined : false,
      plugins: {
        title: { display: Boolean(title), text: title ?? "" },
        legend: { display: round || datasets.length > 1 },
      },
      scales: round ? {} : { x: { stacked }, y: { stacked, beginAtZero: true } },
    },
  };
}
