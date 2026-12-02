import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { ordersKey } from "./useGetOrdersList";
import { orderFormSchema, orderStatusSchema } from "../types/order.schema";
import type { OrderInput, OrderStatusInput } from "../types/order.types";
export function useCreateOrder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: OrderInput) =>
      http.post(endpoints.orders, orderFormSchema.parse(body)),
    onSuccess: () => client.invalidateQueries({ queryKey: ordersKey }),
  });
}
export function useUpdateOrderStatus(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: OrderStatusInput) =>
      http.patch(endpoints.order(id), orderStatusSchema.parse(body)),
    onSuccess: () => client.invalidateQueries({ queryKey: ordersKey }),
  });
}
export function useDeleteOrder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(endpoints.order(id)),
    onSuccess: () => client.invalidateQueries({ queryKey: ordersKey }),
  });
}
