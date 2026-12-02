import { useMemo, useState } from "react";
import { RefreshRounded } from "@mui/icons-material";
import { useGetOrdersList } from "../orders/api/useGetOrdersList";
import { useGetMenuList } from "../menu/api/useGetMenuList";
import { useOrderDialogs } from "../orders/components/useOrderDialogs";
import { ErrorState, PageSkeleton } from "../../shared/ui/feedback";
import { getDashboardSummary } from "./utils/getDashboardSummary";
import DashboardHeader from "./components/DashboardHeader";
import DashboardStats from "./components/DashboardStats";
import OrderOverview from "./components/OrderOverview";
import PopularItems from "./components/PopularItems";
import RecentOrders from "./components/RecentOrders";
export default function Dashboard() {
  const orders = useGetOrdersList();
  const menu = useGetMenuList();
  const actions = useOrderDialogs();
  const [days, setDays] = useState(7);
  const summary = useMemo(
    () => getDashboardSummary(orders.data ?? [], days),
    [orders.data, days],
  );
  if (orders.isPending || menu.isPending) return <PageSkeleton />;
  if (orders.isError)
    return (
      <ErrorState error={orders.error} retry={() => void orders.refetch()} />
    );
  return (
    <>
      <DashboardHeader days={days} onDays={setDays} onAdd={actions.onAdd} />
      <DashboardStats
        summary={summary}
        days={days}
        menuCount={menu.data?.length}
      />
      <p className="data-footnote" aria-label="Order completion overview">
        {summary.openOrders} open orders · {summary.completedOrders} completed
        orders in this period
      </p>
      {menu.isError && (
        <div className="mb-5">
          <ErrorState error={menu.error} retry={() => void menu.refetch()} />
        </div>
      )}
      <div className="dashboard-charts">
        <OrderOverview summary={summary} days={days} />
        <PopularItems summary={summary} days={days} />
      </div>
      <RecentOrders
        orders={summary.recent}
        days={days}
        onEdit={actions.onEdit}
      />
      <div className="dashboard-footer">
        <span>
          <RefreshRounded />
          Updates every 30 seconds · Last updated{" "}
          {new Date(orders.dataUpdatedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        <span>
          Order value reflects saved prices, before any unrecorded payments.
        </span>
      </div>
      {actions.dialogs}
      {actions.notification}
    </>
  );
}
