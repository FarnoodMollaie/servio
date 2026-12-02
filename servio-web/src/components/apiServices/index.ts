import axios from "axios";
import { endpoints } from "./endpoints";
export { getErrorMessage } from "./errors";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
  withCredentials: true,
  timeout: 15_000,
});
export const SESSION_EXPIRED_EVENT = "servio:session-expired";
client.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      ![endpoints.login, endpoints.logout].includes(error.config?.url ?? "")
    ) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);
export const http = {
  get: <T>(url: string, signal?: AbortSignal): Promise<T> =>
    client.get<T>(url, { signal }).then((response) => response.data),
  post: <T = unknown>(url: string, body?: unknown): Promise<T> =>
    client.post<T>(url, body).then((response) => response.data),
  patch: <T = unknown>(url: string, body: unknown): Promise<T> =>
    client.patch<T>(url, body).then((response) => response.data),
  delete: <T = unknown>(url: string): Promise<T> =>
    client.delete<T>(url).then((response) => response.data),
};
