import type { z } from "zod";
import type { loginSchema, userSchema } from "./auth.schema";
export type User = z.infer<typeof userSchema>;
export type Credentials = z.infer<typeof loginSchema>;
