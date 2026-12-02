import { z } from "zod";
export const roleSchema = z.enum(["admin", "staff"]);
export const userSchema = z.object({
  _id: z.string(),
  email: z.email(),
  role: roleSchema,
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});
export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
