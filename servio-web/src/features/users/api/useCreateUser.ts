import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { createUserSchema } from "../types/user.schema";
import type { CreateUserInput } from "../types/user.schema";
import { usersKey } from "./useGetUsers";

export const useCreateUser = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateUserInput) =>
      http.post(endpoints.createUser, createUserSchema.parse(body)),
    onSuccess: () => client.invalidateQueries({ queryKey: usersKey }),
  });
};
