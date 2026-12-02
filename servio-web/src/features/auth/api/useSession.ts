import { useQuery } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { sessionSchema } from "../types/auth.schema";
export const sessionKey = ["session"] as const;
export async function getSession(signal?: AbortSignal) {
  return sessionSchema.parse(await http.get<unknown>(endpoints.session, signal))
    .user;
}
export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: ({ signal }) => getSession(signal),
    staleTime: 0,
    refetchInterval: 30_000,
    retry: false,
  });
}
