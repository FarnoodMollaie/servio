import { useState } from "react";
import { Button, TablePagination } from "@mui/material";
import { AddRounded, DownloadRounded } from "@mui/icons-material";
import PanelPageHeader from "../../../shared/ui/panelPageHeader";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
} from "../../../shared/ui/feedback";
import { getAllOrders, useGetOrdersList } from "../api/useGetOrdersList";
import { useOrderDialogs } from "../components/useOrderDialogs";
import type {
  OrderFilters as FilterValues,
  OrdersQuery,
} from "../types/order.types";
import { downloadOrders } from "../utils/exportOrders";
import OrderList from "../components/OrderList";
import OrderFilters from "../components/OrderFilters";
import OrderMetrics from "../components/OrderMetrics";
export default function OrdersPage() {
  const [filters, setFilters] = useState<FilterValues>({
    search: "",
    period: "all",
    sort: "newest",
    status: "all",
  });
  const [page, setPage] = useState(0);
  const [startDate, setStartDate] = useState<string>();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<unknown>(null);
  const query: OrdersQuery = {
    orderNumber:
      filters.search.trim().replace(/^#/, "").toUpperCase() || undefined,
    completed:
      filters.status === "all" ? undefined : filters.status === "completed",
    startDate,
    sortBy: filters.sort === "value" ? "totalPrice" : "createdAt",
    sortOrder: filters.sort === "oldest" ? "asc" : "desc",
  };
  const orders = useGetOrdersList({ ...query, page: page + 1, limit: 10 });
  const actions = useOrderDialogs();
  const rows = orders.data?.data ?? [];
  const pagination = orders.data?.pagination;
  if (pagination && page >= Math.max(1, pagination.totalPages))
    setPage(Math.max(0, pagination.totalPages - 1));
  function updateFilter(key: keyof FilterValues, value: string) {
    if (key === "period") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      if (value !== "today" && value !== "all")
        start.setDate(start.getDate() - Number(value) + 1);
      setStartDate(value === "all" ? undefined : start.toISOString());
    }
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPage(0);
  }
  async function exportOrders() {
    setExporting(true);
    setExportError(null);
    try {
      downloadOrders(await getAllOrders(query));
    } catch (error) {
      setExportError(error);
    } finally {
      setExporting(false);
    }
  }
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
          disabled={!rows.length || exporting}
          onClick={() => void exportOrders()}
        >
          {exporting ? "Exporting..." : "Export"}
        </Button>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={actions.onAdd}
        >
          New order
        </Button>
      </PanelPageHeader>
      {exportError != null && <ErrorState error={exportError} />}
      <OrderMetrics orders={rows} />
      <section className="panel">
        <OrderFilters
          {...filters}
          onSearch={(value) => updateFilter("search", value)}
          onPeriod={(value) => updateFilter("period", value)}
          onStatus={(value) => updateFilter("status", value)}
          onSort={(value) => updateFilter("sort", value)}
          isFetching={orders.isFetching}
          onRefresh={() => void orders.refetch()}
        />
        {orders.isPending ? (
          <PageSkeleton />
        ) : orders.isError ? (
          <ErrorState
            error={orders.error}
            retry={() => void orders.refetch()}
          />
        ) : rows.length ? (
          <OrderList
            orders={rows}
            onEdit={actions.onEdit}
            onDelete={actions.onDelete}
          />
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
        {pagination && (
          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.min(page, Math.max(0, pagination.totalPages - 1))}
            onPageChange={(_, next) => setPage(next)}
            rowsPerPage={pagination.limit}
            rowsPerPageOptions={[10]}
          />
        )}
      </section>
      <p className="data-footnote">
        Metrics show the current page. Export includes all matching orders.
        Order values use the saved server totals. Orders refresh every 30
        seconds.
      </p>
      {actions.dialogs}
      {actions.notification}
    </>
  );
}
