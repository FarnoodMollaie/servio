import { useQuery } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { ordersResponseSchema } from "../types/order.schema";
import type { OrdersQuery } from "../types/order.types";
export const ordersKey = ["orders"] as const;
export async function getOrdersList(query: OrdersQuery, signal?: AbortSignal) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) params.set(key, String(value));
  });
  return ordersResponseSchema.parse(
    await http.get<unknown>(`${endpoints.orders}?${params}`, signal),
  );
}
// Dashboard totals and CSV exports need every matching page, not just page one.
export async function getAllOrders(
  query: Omit<OrdersQuery, "page" | "limit"> = {},
  signal?: AbortSignal,
) {
  const first = await getOrdersList({ ...query, page: 1, limit: 100 }, signal);
  const orders = [...first.data];
  for (let page = 2; page <= first.pagination.totalPages; page++) {
    const next = await getOrdersList({ ...query, page, limit: 100 }, signal);
    orders.push(...next.data);
  }
  return orders;
}
export function useGetOrdersList(query: OrdersQuery = {}) {
  return useQuery({
    queryKey: [...ordersKey, "list", query],
    queryFn: ({ signal }) => getOrdersList(query, signal),
    refetchInterval: 30_000,
  });
}
export function useGetAllOrders() {
  return useQuery({
    queryKey: [...ordersKey, "all"],
    queryFn: ({ signal }) => getAllOrders({}, signal),
    refetchInterval: 30_000,
  });
}
