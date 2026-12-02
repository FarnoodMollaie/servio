import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { http } from "../../components/apiServices";
import { endpoints } from "../../components/apiServices/endpoints";
import { userSchema } from "../../features/auth/types/auth.schema";
export const userProfileKey = ["me"] as const;
export async function getUserProfile(signal?: AbortSignal) {
  try {
    return userSchema.parse(
      await http.get<unknown>(endpoints.userProfile, signal),
    );
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401)
      return null;
    throw error;
  }
}
export function useGetUserProfile() {
  return useQuery({
    queryKey: userProfileKey,
    queryFn: ({ signal }) => getUserProfile(signal),
    staleTime: 0,
    refetchInterval: 30_000,
    retry: false,
  });
}
