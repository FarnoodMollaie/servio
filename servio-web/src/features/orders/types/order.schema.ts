import { z } from "zod";
const menuItemIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Choose a valid menu item.");
export const orderItemSchema = z.object({
  menuItemId: menuItemIdSchema,
  title: z.string().min(1),
  unitPrice: z.number().finite().nonnegative(),
  quantity: z.number().int().positive(),
});
export const orderSchema = z.object({
  _id: z.string(),
  orderNumber: z.string().optional(),
  orderItems: z.array(orderItemSchema),
  totalPrice: z.number().finite().nonnegative(),
  completed: z.boolean(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export const ordersResponseSchema = z.object({
  data: z.array(orderSchema),
  pagination: z.object({
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  }),
});
export const orderFormSchema = z.object({
  orderItems: z
    .array(
      z.object({
        menuItemId: menuItemIdSchema,
        quantity: z.number().int().min(1).max(500),
      }),
    )
    .min(1, "Add at least one menu item.")
    .max(500, "An order can contain up to 500 items."),
});
export const orderStatusSchema = z.object({ completed: z.boolean() });
