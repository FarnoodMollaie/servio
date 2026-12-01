import type { IncomingMessage, ServerResponse } from "node:http";
export interface SessionUser {
  id: string;
  email: string;
  role: "admin" | "staff";
  expiresAt: number;
}
export function readClaims(cookie?: string): SessionUser | null;
export function createApiMiddleware(
  target: string,
): (
  request: IncomingMessage,
  response: ServerResponse,
  next?: () => void,
) => Promise<void>;
