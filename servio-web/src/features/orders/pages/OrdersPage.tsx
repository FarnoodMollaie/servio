import { Button, TablePagination } from "@mui/material";
import { AddRounded, DownloadRounded } from "@mui/icons-material";
import PanelPageHeader from "../../../shared/ui/panelPageHeader";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
} from "../../../shared/ui/feedback";
import { useGetOrdersList } from "../api/useGetOrdersList";
import { useOrderDialogs } from "../components/useOrderDialogs";
import { useOrderFilters } from "../hooks/useOrderFilters";
import { downloadOrders } from "../utils/exportOrders";
import OrderList from "../components/OrderList";
import OrderFilters from "../components/OrderFilters";
import OrderMetrics from "../components/OrderMetrics";
export default function OrdersPage() {
  const orders = useGetOrdersList();
  const actions = useOrderDialogs();
  const filters = useOrderFilters(orders.data ?? []);
  if (orders.isPending) return <PageSkeleton />;
  if (orders.isError)
    return (
      <ErrorState error={orders.error} retry={() => void orders.refetch()} />
    );
  const { filtered, page } = filters;
  return (
    <>
      <PanelPageHeader
        eyebrow="KEEP THINGS MOVING"
        title="Orders"
        subtitle="A little organization for every order."
      >
        <Button
          variant="outlined"
          startIcon={<DownloadRounded />}
          disabled={!filtered.length}
          onClick={() => downloadOrders(filtered)}
        >
          Export
        </Button>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={actions.onAdd}
        >
          New order
        </Button>
      </PanelPageHeader>
      <OrderMetrics orders={filtered} />
      <section className="panel">
        <OrderFilters
          {...filters}
          isFetching={orders.isFetching}
          onRefresh={() => void orders.refetch()}
        />
        {filtered.length ? (
          <>
            <OrderList
              orders={filtered.slice(page * 10, page * 10 + 10)}
              onEdit={actions.onEdit}
              onDelete={actions.onDelete}
            />
            <TablePagination
              component="div"
              count={filtered.length}
              page={page}
              onPageChange={(_, next) => filters.setPage(next)}
              rowsPerPage={10}
              rowsPerPageOptions={[10]}
            />
          </>
        ) : (
          <EmptyState
            title={
              filters.search ||
              filters.period !== "all" ||
              filters.status !== "all"
                ? "No matching orders"
                : "Ready for your first order?"
            }
            description={
              filters.search ||
              filters.period !== "all" ||
              filters.status !== "all"
                ? "Try another search or a different date range."
                : "Create an order and keep the kitchen moving."
            }
            action={
              <Button
                variant="contained"
                startIcon={<AddRounded />}
                onClick={actions.onAdd}
              >
                New order
              </Button>
            }
          />
        )}
      </section>
      <p className="data-footnote">
        Order values use the saved server totals. Orders refresh every 30
        seconds.
      </p>
      {actions.dialogs}
      {actions.notification}
    </>
  );
}
