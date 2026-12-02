import { useMemo, useState } from "react";
import type { Order, OrderFilters } from "../types/order.types";
import { filterOrders } from "../utils/filterOrders";
export function useOrderFilters(orders: Order[]) {
  const [filters, setFilters] = useState<OrderFilters>({
    search: "",
    period: "all",
    sort: "newest",
    status: "all",
  });
  const [page, setPage] = useState(0);
  const filtered = useMemo(
    () => filterOrders(orders, filters),
    [orders, filters],
  );
  function update(key: keyof OrderFilters, value: string) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPage(0);
  }
  return {
    ...filters,
    filtered,
    page: Math.min(page, Math.max(0, Math.ceil(filtered.length / 10) - 1)),
    setPage,
    onSearch: (value: string) => update("search", value),
    onPeriod: (value: string) => update("period", value),
    onStatus: (value: string) => update("status", value),
    onSort: (value: string) => update("sort", value),
  };
}
