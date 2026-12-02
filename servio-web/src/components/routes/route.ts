export const route = {
  homePath: "/",
  publicMenuPath: "/menu",
  loginPath: "/login",
  workspacePath: "/app",
  dashboardPath: "/app/dashboard",
  ordersPath: "/app/orders",
  menuPath: "/app/menu",
  userManagementPath: "/app/user-management",
};
export function workspaceHome(role: "admin" | "staff") {
  return role === "admin" ? route.dashboardPath : route.ordersPath;
}
