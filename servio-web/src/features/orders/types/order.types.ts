import type { z } from "zod";
import type {
  orderSchema,
  orderItemSchema,
  orderFormSchema,
  orderStatusSchema,
} from "./order.schema";
export type Order = z.infer<typeof orderSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type OrderInput = z.infer<typeof orderFormSchema>;
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;
export type OrderLine = OrderItem;
export interface OrderFilters {
  search: string;
  period: string;
  sort: string;
  status: string;
}
