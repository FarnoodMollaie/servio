import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import { route, workspaceHome } from "../../../components/routes/route";
import {
  getUserProfile,
  userProfileKey,
} from "../../../shared/api/useGetUserProfile";
import { ordersKey } from "../../orders/api/useGetOrdersList";
import type { Credentials } from "../types/auth.types";

export function useLogin() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  return useMutation({
    mutationFn: async (body: Credentials) => {
      await http.post(endpoints.login, body);
      const user = await getUserProfile();
      if (!user)
        throw new Error(
          "Sign-in succeeded, but the server could not validate the session. Please contact your administrator.",
        );
      return user;
    },
    onSuccess: async (user) => {
      await client.cancelQueries({ queryKey: ordersKey });
      client.removeQueries({ queryKey: ordersKey });
      client.setQueryData(userProfileKey, user);
      const requested: unknown = location.state?.from;
      const allowed =
        user.role === "admin"
          ? [route.dashboardPath, route.ordersPath, route.menuPath]
          : [route.ordersPath];
      await navigate(
        typeof requested === "string" && allowed.includes(requested)
          ? requested
          : workspaceHome(user.role),
        { replace: true },
      );
    },
  });
}
