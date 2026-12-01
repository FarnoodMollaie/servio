import { z } from "zod";

export const roleSchema = z.enum(["admin", "staff"]);
export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  role: roleSchema,
  expiresAt: z.number(),
});
export type User = z.infer<typeof userSchema>;
export const menuItemSchema = z.object({
  _id: z.string(),
  title: z.string(),
  price: z.number().finite(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type MenuItem = z.infer<typeof menuItemSchema>;
export const orderItemSchema = z.object({
  title: z.string().trim().min(1),
  price: z.number().finite().nonnegative(),
});
export const orderSchema = z.object({
  _id: z.string(),
  orderItems: z.array(orderItemSchema),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Order = z.infer<typeof orderSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export const menuFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter an item name.")
    .max(150, "Use 150 characters or fewer."),
  price: z
    .number()
    .finite()
    .nonnegative("Price cannot be negative.")
    .max(1_000_000_000, "Enter a smaller price."),
});
export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
export const orderFormSchema = z.object({
  orderItems: z
    .array(orderItemSchema)
    .min(1, "Add at least one menu item.")
    .max(500, "An order can contain up to 500 items."),
});
