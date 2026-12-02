import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { orderSchema } from "../types/order.schema";
export const ordersKey = ["orders"] as const;
export function useGetOrdersList() {
  return useQuery({
    queryKey: ordersKey,
    queryFn: async ({ signal }) =>
      z
        .array(orderSchema)
        .parse(await http.get<unknown>(endpoints.orders, signal)),
    refetchInterval: 30_000,
  });
}
