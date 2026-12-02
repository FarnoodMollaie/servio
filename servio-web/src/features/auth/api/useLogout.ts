import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { route } from "../../../components/routes/route";
import { userProfileKey } from "../../../shared/api/useGetUserProfile";
export function useLogout() {
  const client = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: () => http.post(endpoints.logout),
    onSuccess: async () => {
      await client.cancelQueries();
      client.clear();
      client.setQueryData(userProfileKey, null);
      await navigate(route.loginPath, { replace: true });
    },
  });
}
