import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "../../../shared/ui/feedback";
import { money } from "../../../shared/utils/format";
import type { DashboardSummary, ChartMetric } from "../types/dashboard.types";
export default function OrderOverview({
  summary,
  days,
}: {
  summary: DashboardSummary;
  days: number;
}) {
  const [chartMetric, setChartMetric] = useState<ChartMetric>("value");
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h2>Order overview</h2>
          <p>A daily look at your restaurant’s activity.</p>
        </div>
        <div className="chart-toggle" aria-label="Chart metric">
          <button
            aria-pressed={chartMetric === "value"}
            className={chartMetric === "value" ? "selected" : ""}
            onClick={() => setChartMetric("value")}
          >
            Value
          </button>
          <button
            aria-pressed={chartMetric === "orders"}
            className={chartMetric === "orders" ? "selected" : ""}
            onClick={() => setChartMetric("orders")}
          >
            Orders
          </button>
        </div>
      </div>
      <div className="chart-value-row">
        <strong>
          {chartMetric === "value"
            ? money(summary.total)
            : summary.current.length}
        </strong>
        <span>over the last {days} days</span>
        <span className="chart-legend">
          <i />
          {chartMetric === "value" ? "Order value" : "Orders"}
        </span>
      </div>
      {summary.current.length ? (
        <div
          className="area-chart"
          role="img"
          aria-label={`Daily ${chartMetric === "value" ? "order value" : "order count"} over the last ${days} days. Total ${chartMetric === "value" ? money(summary.total) : summary.current.length}.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={summary.chart}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2c8a62" stopOpacity={0.19} />
                  <stop offset="100%" stopColor="#2c8a62" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 5"
                vertical={false}
                stroke="#e9eeeb"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                minTickGap={30}
                tick={{ fontSize: 12, fill: "#8b968f" }}
                dy={12}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#8b968f" }}
                width={65}
                allowDecimals={chartMetric === "value"}
                tickFormatter={(value) =>
                  chartMetric === "value"
                    ? new Intl.NumberFormat("en", {
                        notation: "compact",
                      }).format(Number(value))
                    : String(value)
                }
              />
              <Tooltip
                contentStyle={{
                  border: "1px solid #e4eae5",
                  borderRadius: 10,
                  fontSize: 13,
                }}
                formatter={(value) => [
                  chartMetric === "value"
                    ? money(Number(value))
                    : String(value),
                  chartMetric === "value" ? "Order value" : "Orders",
                ]}
              />
              <Area
                isAnimationActive={false}
                type="monotone"
                dataKey={chartMetric}
                stroke="#27825e"
                strokeWidth={2.5}
                fill="url(#orderGradient)"
                activeDot={{ r: 5, stroke: "#fff", strokeWidth: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState
          title="A new chapter starts here"
          description="Your order activity will appear as orders come in."
        />
      )}
    </section>
  );
}
