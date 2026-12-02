import { endpoints } from "./endpoints";
import axios from "axios";
import { z } from "zod";
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (error.response?.status === 401)
      return error.config?.url === endpoints.login
        ? "Email or password is incorrect."
        : "Your session has expired. Please sign in again.";
    if (error.response?.status === 403)
      return "Your account does not have permission for this action.";
    if (Array.isArray(message)) return message.join(" ");
    if (typeof message === "string") return message;
    if (!error.response)
      return "Unable to reach the server. Check your connection and try again.";
  }
  if (error instanceof z.ZodError)
    return "The server returned data in an unexpected format.";
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}
