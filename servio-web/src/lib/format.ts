import type { Order } from "./schemas";

const currency = import.meta.env.VITE_CURRENCY || "USD";
const locale = import.meta.env.VITE_LOCALE || "en-US";
export function money(value: number) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
      value,
    );
  }
}
export function orderTotal(order: Order) {
  return order.orderItems.reduce((sum, item) => sum + item.price, 0);
}
export function dateTime(date?: string) {
  return date && !Number.isNaN(new Date(date).getTime())
    ? new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(date))
    : "Date unavailable";
}
export function shortId(id: string) {
  return `#${id.slice(-6).toUpperCase()}`;
}
export function groupItems(items: Order["orderItems"]) {
  const groups = new Map<
    string,
    { title: string; price: number; quantity: number }
  >();
  items.forEach((item) => {
    const key = JSON.stringify([item.title, item.price]);
    const previous = groups.get(key);
    groups.set(key, { ...item, quantity: (previous?.quantity ?? 0) + 1 });
  });
  return [...groups.values()];
}
export function downloadOrders(orders: Order[]) {
  const cell = (value: string | number) =>
    `"${String(value)
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""')}"`;
  const rows = [
    [
      "Order ID",
      "Created at",
      "Items",
      "Item count",
      `Order value (${currency})`,
    ],
    ...orders.map((order) => [
      order._id,
      order.createdAt ?? "",
      groupItems(order.orderItems)
        .map((item) => `${item.quantity} x ${item.title}`)
        .join("; "),
      order.orderItems.length,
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
