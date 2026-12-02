import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { menuItemSchema } from "../types/menu.schema";
export const menuKey = ["menu"] as const;
export function useGetMenuList() {
  return useQuery({
    queryKey: menuKey,
    queryFn: async ({ signal }) =>
      z
        .array(menuItemSchema)
        .parse(await http.get<unknown>(endpoints.menu, signal)),
    refetchInterval: 60_000,
  });
}
