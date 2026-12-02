import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { route } from "./route";
import ProtectedRoute, {
  AdminRoute,
  WorkspaceRedirect,
} from "./ProtectedRoute";
import RouteBoundary from "./RouteBoundary";
import Layout from "../../shared/ui/layout";
import NotFound from "../../shared/ui/notFound";
const UserManagement = lazy(
  () => import("../../features/users/pages/UserManagement"),
);
const PublicMenu = lazy(() => import("../../features/menu/pages/PublicMenu"));
const Login = lazy(() => import("../../features/auth/login"));
const Dashboard = lazy(() => import("../../features/dashboard"));
const Orders = lazy(() => import("../../features/orders/pages/OrdersPage"));
const MenuManagement = lazy(
  () => import("../../features/menu/pages/MenuManagement"),
);
export const router = createBrowserRouter([
  {
    element: <RouteBoundary />,
    children: [
      { path: route.homePath, element: <PublicMenu /> },
      { path: route.publicMenuPath, element: <PublicMenu /> },
      { path: route.loginPath, element: <Login /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: route.workspacePath,
            element: <Layout />,
            children: [
              { index: true, element: <WorkspaceRedirect /> },
              { path: route.ordersPath, element: <Orders /> },
              {
                element: <AdminRoute />,
                children: [
                  { path: route.dashboardPath, element: <Dashboard /> },
                  { path: route.menuPath, element: <MenuManagement /> },
                  {
                    path: route.userManagementPath,
                    element: <UserManagement />,
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
