import axios from "axios";
import { QueryClient } from "@tanstack/react-query";
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20_000,
      refetchOnWindowFocus: true,
      retry: (count, error) =>
        !(
          axios.isAxiosError(error) &&
          [400, 401, 403, 502].includes(error.response?.status ?? 0)
        ) && count < 1,
    },
    mutations: { retry: false },
  },
});
