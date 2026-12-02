import type { getDashboardSummary } from "../utils/getDashboardSummary";
export type DashboardSummary = ReturnType<typeof getDashboardSummary>;
export type ChartMetric = "value" | "orders";
