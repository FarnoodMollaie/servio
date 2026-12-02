import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { EmptyState } from "../../../shared/ui/feedback";
import type { DashboardSummary } from "../types/dashboard.types";
const colors = ["#23805c", "#9cbd77", "#e3b976", "#85b3b0", "#dbe5d8"];
export default function PopularItems({
  summary,
  days,
}: {
  summary: DashboardSummary;
  days: number;
}) {
  return (
    <section className="panel popular-panel">
      <div className="panel-heading">
        <div>
          <h2>Popular items</h2>
          <p>What’s finding its way to the table.</p>
        </div>
        <span className="small-pill">{days} days</span>
      </div>
      {summary.top.length ? (
        <>
          <div
            className="donut-chart"
            role="img"
            aria-label={`${summary.items} items ordered. ${summary.top.map((item) => `${item.name}: ${item.value}`).join(", ")}.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={summary.top}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={66}
                  outerRadius={86}
                  paddingAngle={4}
                  cornerRadius={4}
                  stroke="none"
                >
                  {summary.top.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} items`, "Quantity"]}
                  contentStyle={{ borderRadius: 10, fontSize: 13 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong>{summary.items}</strong>
              <span>items ordered</span>
            </div>
          </div>
          <div className="popular-legend">
            {summary.top.map((item, index) => (
              <div key={item.name}>
                <i style={{ background: colors[index] }} />
                <span title={item.name}>{item.name}</span>
                <strong>{item.value}</strong>
                <span className="popular-percent">
                  {Math.round((item.value / summary.items) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="Favorites in the making"
          description="Your most ordered items will appear here."
        />
      )}
    </section>
  );
}
