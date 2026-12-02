import { TrendingUpRounded, TrendingDownRounded } from "@mui/icons-material";
export default function Trend({
  current,
  previous,
  days,
}: {
  current: number;
  previous: number;
  days: number;
}) {
  if (!previous)
    return <span className="metric-context">No orders in previous period</span>;
  const change = ((current - previous) / previous) * 100;
  return (
    <span className={`metric-trend ${change < 0 ? "negative" : ""}`}>
      {change < 0 ? <TrendingDownRounded /> : <TrendingUpRounded />}
      <strong>{Math.abs(change).toFixed(1)}%</strong>
      <span>vs. previous {days} days</span>
    </span>
  );
}
