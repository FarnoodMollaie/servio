import type { z } from "zod";
import type { menuItemSchema, menuFormSchema } from "./menu.schema";
export type MenuItem = z.infer<typeof menuItemSchema>;
export type MenuInput = z.infer<typeof menuFormSchema>;
