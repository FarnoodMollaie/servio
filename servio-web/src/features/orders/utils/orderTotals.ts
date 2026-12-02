import type { Order, OrderItem } from "../types/order.types";
export function orderTotal(order: Order) {
  return order.totalPrice;
}
export function orderItemCount(order: Order) {
  return order.orderItems.reduce((sum, item) => sum + item.quantity, 0);
}
export function groupItems(items: OrderItem[]) {
  const groups = new Map<string, OrderItem>();
  for (const item of items) {
    const key = JSON.stringify([item.menuItemId, item.title, item.unitPrice]);
    const previous = groups.get(key);
    groups.set(key, {
      ...item,
      quantity: (previous?.quantity ?? 0) + item.quantity,
    });
  }
  return [...groups.values()];
}
