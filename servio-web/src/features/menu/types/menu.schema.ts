import { z } from "zod";
export const menuItemSchema = z.object({
  _id: z.string(),
  title: z.string(),
  description: z.string().default(""),
  price: z.number().finite(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export const menuFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter an item name.")
    .max(150, "Use 150 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(1, "Enter a description.")
    .max(2000, "Use 2000 characters or fewer."),
  price: z
    .number()
    .finite()
    .nonnegative("Price cannot be negative.")
    .max(1_000_000_000, "Enter a smaller price."),
});
