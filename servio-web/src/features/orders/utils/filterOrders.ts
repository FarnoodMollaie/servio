import type { Order, OrderFilters } from "../types/order.types";
import { orderTotal } from "./orderTotals";
export function filterOrders(
  orders: Order[],
  { search, period, sort, status }: OrderFilters,
  now = new Date(),
) {
  const cutoff = new Date(now);
  cutoff.setHours(0, 0, 0, 0);
  if (period !== "today" && period !== "all")
    cutoff.setDate(cutoff.getDate() - Number(period) + 1);
  return orders
    .filter(
      (order) =>
        (status === "all" ||
          (status === "completed" ? order.completed : !order.completed)) &&
        (period === "all" ||
          Boolean(order.createdAt && new Date(order.createdAt) >= cutoff)) &&
        (order._id + " " + order.orderItems.map((item) => item.title).join(" "))
          .toLowerCase()
          .includes(search.toLowerCase().replace(/^#/, "")),
    )
    .sort((a, b) =>
      sort === "value"
        ? orderTotal(b) - orderTotal(a)
        : sort === "oldest"
          ? (a.createdAt ?? "").localeCompare(b.createdAt ?? "")
          : (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
    );
}
