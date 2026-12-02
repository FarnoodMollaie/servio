import { z } from "zod";
export const roleSchema = z.enum(["admin", "staff"]);
export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  role: roleSchema,
  expiresAt: z.number(),
});
export const sessionSchema = z.object({ user: userSchema.nullable() });
export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
