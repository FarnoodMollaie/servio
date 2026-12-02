import type { Order } from "../../orders/types/order.types";
import { orderItemCount, orderTotal } from "../../orders/utils/orderTotals";
export function getDashboardSummary(
  orders: Order[],
  days: number,
  now = new Date(),
) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  const previousStart = new Date(start);
  previousStart.setDate(start.getDate() - days);
  const currentTime = now.getTime();
  const current = orders.filter(
    (order) =>
      order.createdAt &&
      new Date(order.createdAt) >= start &&
      new Date(order.createdAt).getTime() <= currentTime,
  );
  const previous = orders.filter(
    (order) =>
      order.createdAt &&
      new Date(order.createdAt) >= previousStart &&
      new Date(order.createdAt) < start,
  );
  const total = current.reduce((sum, order) => sum + orderTotal(order), 0);
  const previousTotal = previous.reduce(
    (sum, order) => sum + orderTotal(order),
    0,
  );
  const popular = new Map<string, number>();
  const key = (date: Date) =>
    `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const buckets = new Map<
    string,
    { date: string; value: number; orders: number }
  >();
  for (let i = 0; i < days; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    buckets.set(key(date), {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      value: 0,
      orders: 0,
    });
  }
  current.forEach((order) => {
    order.orderItems.forEach((item) =>
      popular.set(item.title, (popular.get(item.title) ?? 0) + item.quantity),
    );
    const bucket = buckets.get(key(new Date(order.createdAt!)));
    if (bucket) {
      bucket.orders++;
      bucket.value += orderTotal(order);
    }
  });
  const ranked = [...popular]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const top =
    ranked.length > 5
      ? [
          ...ranked.slice(0, 4),
          {
            name: "Other items",
            value: ranked.slice(4).reduce((sum, item) => sum + item.value, 0),
          },
        ]
      : ranked;
  return {
    current,
    openOrders: current.filter((order) => !order.completed).length,
    completedOrders: current.filter((order) => order.completed).length,
    previous,
    total,
    previousTotal,
    average: current.length ? total / current.length : 0,
    previousAverage: previous.length ? previousTotal / previous.length : 0,
    chart: [...buckets.values()],
    top,
    items: current.reduce((sum, order) => sum + orderItemCount(order), 0),
    recent: [...current]
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .slice(0, 5),
  };
}
