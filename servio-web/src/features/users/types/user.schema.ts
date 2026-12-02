import { z } from "zod";
import { roleSchema, userSchema } from "../../auth/types/auth.schema";

export const managedUserSchema = userSchema.extend({
  firstName: z.string(),
  lastName: z.string(),
  createdAt: z.string().optional(),
});

export const createUserSchema = z.object({
  firstName: z.string().trim().min(1, "Enter a first name."),
  lastName: z.string().trim().min(1, "Enter a last name."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().min(8, "Use at least 8 characters."),
  role: roleSchema,
});

export type ManagedUser = z.infer<typeof managedUserSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
