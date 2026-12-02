import { route } from "../../../components/routes/route";
import { Link } from "react-router-dom";
import {
  PaymentsOutlined,
  ReceiptLongOutlined,
  ShoppingBagOutlined,
  RestaurantMenuRounded,
} from "@mui/icons-material";
import { money } from "../../../shared/utils/format";
import type { DashboardSummary } from "../types/dashboard.types";
import Trend from "./Trend";
export default function DashboardStats({
  summary,
  days,
  menuCount,
}: {
  summary: DashboardSummary;
  days: number;
  menuCount?: number;
}) {
  const metrics = [
    {
      label: "Total order value",
      value: money(summary.total),
      icon: <PaymentsOutlined />,
      color: "",
      current: summary.total,
      previous: summary.previousTotal,
    },
    {
      label: "Total orders",
      value: summary.current.length.toLocaleString(),
      icon: <ReceiptLongOutlined />,
      color: "blue",
      current: summary.current.length,
      previous: summary.previous.length,
    },
    {
      label: "Average order value",
      value: money(summary.average),
      icon: <ShoppingBagOutlined />,
      color: "gold",
      current: summary.average,
      previous: summary.previousAverage,
    },
  ];
  return (
    <div className="dashboard-stats">
      {metrics.map((metric) => (
        <article className="stat-card" key={metric.label}>
          <div className="stat-top">
            <span>{metric.label}</span>
            <span className={`stat-icon ${metric.color}`}>{metric.icon}</span>
          </div>
          <strong className="stat-value">{metric.value}</strong>
          <Trend
            current={metric.current}
            previous={metric.previous}
            days={days}
          />
        </article>
      ))}
      <article className="stat-card">
        <div className="stat-top">
          <span>Menu items</span>
          <span className="stat-icon purple">
            <RestaurantMenuRounded />
          </span>
        </div>
        <strong className="stat-value">{menuCount ?? "—"}</strong>
        <Link to={route.menuPath} className="metric-link">
          Manage your menu
        </Link>
      </article>
    </div>
  );
}
