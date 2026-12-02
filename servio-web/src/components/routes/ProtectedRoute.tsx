import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { Button } from "@mui/material";
import { useCurrentUser } from "../../shared/hooks/useCurrentUser";
import Brand from "../../shared/ui/brand";
import { ErrorState, Loading } from "../../shared/ui/feedback";
import { route, workspaceHome } from "./route";
import { useGetUserProfile } from "../../shared/api/useGetUserProfile";
export default function ProtectedRoute() {
  const session = useGetUserProfile();
  const location = useLocation();
  if (session.isPending) return <Loading full />;
  if (session.isError)
    return (
      <main id="main-content" className="mx-auto max-w-xl p-8">
        <Brand />
        <div className="mt-8">
          <ErrorState
            error={session.error}
            retry={() => void session.refetch()}
          />
        </div>
        <Button component={Link} to={route.homePath}>
          Public menu
        </Button>
      </main>
    );
  if (!session.data)
    return (
      <Navigate
        to={route.loginPath}
        replace
        state={{ from: location.pathname }}
      />
    );
  return <Outlet context={session.data} />;
}
export function AdminRoute() {
  const user = useCurrentUser();
  return user.role === "admin" ? (
    <Outlet context={user} />
  ) : (
    <Navigate to={route.ordersPath} replace />
  );
}
export function WorkspaceRedirect() {
  const user = useCurrentUser();
  return <Navigate to={workspaceHome(user.role)} replace />;
}
