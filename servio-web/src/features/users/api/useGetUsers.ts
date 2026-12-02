import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { managedUserSchema } from "../types/user.schema";

export const usersKey = ["users"] as const;

export function useGetUsers() {
  return useQuery({
    queryKey: usersKey,
    queryFn: async ({ signal }) =>
      z
        .array(managedUserSchema)
        .parse(await http.get<unknown>(endpoints.users, signal)),
  });
}
