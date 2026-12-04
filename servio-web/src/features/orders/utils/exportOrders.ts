import type { Order } from "../types/order.types";
import { groupItems, orderItemCount, orderTotal } from "./orderTotals";
const currency = import.meta.env.VITE_CURRENCY || "USD";
export function downloadOrders(orders: Order[]) {
  const cell = (value: string | number) =>
    `"${String(value)
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""')}"`;
  const rows = [
    [
      "Order ID",
      "Order number",
      "Created at",
      "Items",
      "Item count",
      "Status",
      `Order value (${currency})`,
    ],
    ...orders.map((order) => [
      order._id,
      order.orderNumber ?? "",
      order.createdAt ?? "",
      groupItems(order.orderItems)
        .map((item) => `${item.quantity} x ${item.title}`)
        .join("; "),
      orderItemCount(order),
      order.completed ? "Completed" : "Open",
      orderTotal(order),
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8;" },
    ),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `servio-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
