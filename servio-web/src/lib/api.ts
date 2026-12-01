import axios from "axios";
import { QueryClient, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { menuItemSchema, orderSchema, userSchema } from "./schemas";

export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 15_000,
});
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20_000,
      retry: (count, error) =>
        !axios.isAxiosError(error) ||
        ![401, 403, 400, 502].includes(error.response?.status ?? 0)
          ? count < 1
          : false,
      refetchOnWindowFocus: true,
    },
    mutations: { retry: false },
  },
});
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (error.response?.status === 401)
      return error.config?.url === "/auth/login"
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
export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: async () =>
      z
        .object({ user: userSchema.nullable() })
        .parse((await api.get("/session")).data).user,
    staleTime: 0,
    refetchInterval: 30_000,
    retry: false,
  });
}
export function useMenu() {
  return useQuery({
    queryKey: ["menu"],
    queryFn: async () =>
      z.array(menuItemSchema).parse((await api.get("/menu")).data),
    refetchInterval: 60_000,
  });
}
export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () =>
      z.array(orderSchema).parse((await api.get("/orders")).data),
    refetchInterval: 30_000,
  });
}
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.startsWith("/auth/")
    ) {
      queryClient.setQueryData(["session"], null);
      queryClient.removeQueries({ queryKey: ["orders"] });
    }
    return Promise.reject(error);
  },
);
