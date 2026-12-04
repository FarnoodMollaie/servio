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
export interface OrdersQuery {
  orderNumber?: string;
  completed?: boolean;
  minPrice?: number;
  maxPrice?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: "createdAt" | "totalPrice" | "orderNumber";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}
export interface OrderFilters {
  search: string;
  period: string;
  sort: string;
  status: string;
}
