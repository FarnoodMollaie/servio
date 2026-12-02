import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { menuKey } from "./useGetMenuList";
import { menuFormSchema } from "../types/menu.schema";
import type { MenuInput, MenuItem } from "../types/menu.types";
export function useSaveMenuItem(item: MenuItem | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: MenuInput) => {
      const data = menuFormSchema.parse(body);
      return item
        ? http.patch(endpoints.menuItem(item._id), data)
        : http.post(endpoints.menu, data);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: menuKey }),
  });
}
export function useDeleteMenuItem() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(endpoints.menuItem(id)),
    onSuccess: () => client.invalidateQueries({ queryKey: menuKey }),
  });
}
