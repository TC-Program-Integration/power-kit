/**
 * @file index.ts
 * @description Subpath entry point for the Chart.js-backed chart components (`@tc-program-integration/power-kit/ui/chart`),
 * isolating the optional `chart.js` peer dependency from consumers who only need forms/tables.
 */

export { Chart, type ChartProps } from "./Chart";
export { countBy, sumBy, type Series } from "./aggregate";
export { type ChartDataset, type ChartType } from "./chartConfig";
