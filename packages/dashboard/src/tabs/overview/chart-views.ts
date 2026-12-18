export const CHART_VIEWS = ['net', 'firms'] as const;
export type ChartView = (typeof CHART_VIEWS)[number];

export const isChartView = (value: string): value is ChartView => (CHART_VIEWS as readonly string[]).includes(value);
