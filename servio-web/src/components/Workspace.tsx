import { useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Avatar, Button, Drawer, IconButton, Tooltip } from "@mui/material";
import {
  DashboardRounded,
  ReceiptLongRounded,
  RestaurantMenuRounded,
  OpenInNewRounded,
  LogoutRounded,
  MenuRounded,
  ChevronRightRounded,
  RestaurantRounded,
} from "@mui/icons-material";
import { api, useSession } from "../lib/api";
import type { User } from "../lib/schemas";
import { Brand, ErrorState, Loading } from "./Common";

export function useUser() {
  return useOutletContext<User>();
}
export function Workspace() {
  const session = useSession();
  const [mobile, setMobile] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const logout = useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: () => {
      client.clear();
      client.setQueryData(["session"], null);
      navigate("/login", { replace: true });
    },
  });
  if (session.isPending) return <Loading full />;
  if (session.isError)
    return (
      <div className="mx-auto max-w-xl p-8">
        <Brand />
        <div className="mt-8">
          <ErrorState
            error={session.error}
            retry={() => void session.refetch()}
          />
        </div>
        <Button component={Link} to="/">
          Public menu
        </Button>
      </div>
    );
  if (!session.data)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  const user = session.data;
  const links = [
    ...(user.role === "admin"
      ? [
          {
            to: "/app/dashboard",
            title: "Overview",
            icon: <DashboardRounded />,
          },
        ]
      : []),
    { to: "/app/orders", title: "Orders", icon: <ReceiptLongRounded /> },
    ...(user.role === "admin"
      ? [
          {
            to: "/app/menu",
            title: "Menu management",
            icon: <RestaurantMenuRounded />,
          },
        ]
      : []),
  ];
  const title =
    links.find((link) => location.pathname.startsWith(link.to))?.title ??
    "Workspace";
  const sidebar = (
    <aside className="sidebar-inner">
      <Link
        to={user.role === "admin" ? "/app/dashboard" : "/app/orders"}
        className="brand-link"
        aria-label="Servio home"
      >
        <Brand />
      </Link>
      <div className="restaurant-switch">
        <span className="restaurant-avatar">
          <RestaurantRounded fontSize="small" />
        </span>
        <div>
          <strong>Your restaurant</strong>
          <span>Restaurant workspace</span>
        </div>
      </div>
      <p className="nav-caption">WORKSPACE</p>
      <nav aria-label="Workspace navigation">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setMobile(false)}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            {link.icon}
            <span>{link.title}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="public-menu-callout">
          <span className="callout-icon">
            <RestaurantMenuRounded />
          </span>
          <strong>A menu worth sharing</strong>
          <p>Give your guests a taste of what’s cooking.</p>
          <Button
            component={Link}
            to="/"
            fullWidth
            variant="outlined"
            endIcon={<OpenInNewRounded fontSize="small" />}
          >
            View public menu
          </Button>
        </div>
        <div className="sidebar-foot">
          Made for good service.<span>servio</span>
        </div>
      </div>
    </aside>
  );
  return (
    <div className="workspace">
      <div className="desktop-sidebar">{sidebar}</div>
      <Drawer
        open={mobile}
        onClose={() => setMobile(false)}
        slotProps={{ paper: { sx: { width: 252 } } }}
      >
        {sidebar}
      </Drawer>
      <div className="workspace-body">
        <header className="topbar">
          <div className="flex min-w-0 items-center gap-3">
            <IconButton
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <MenuRounded />
            </IconButton>
            <span className="breadcrumb-parent">Workspace</span>
            <ChevronRightRounded className="breadcrumb-chevron" />
            <span className="breadcrumb-current">{title}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="role-badge">
              {user.role === "admin" ? "Admin workspace" : "Staff workspace"}
            </span>
            <div className="profile">
              <Avatar
                sx={{
                  width: 35,
                  height: 35,
                  bgcolor: "#e8ede7",
                  color: "#476448",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {user.email.slice(0, 2).toUpperCase()}
              </Avatar>
              <div>
                <strong>{user.email.split("@")[0]}</strong>
                <span>
                  {user.role === "admin" ? "Administrator" : "Staff member"}
                </span>
              </div>
            </div>
            <Tooltip title="Sign out">
              <IconButton
                aria-label="Sign out"
                disabled={logout.isPending}
                onClick={() => logout.mutate()}
                size="small"
              >
                <LogoutRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>
        </header>
        <main id="main-content" className="workspace-main">
          {logout.isError ? (
            <div className="mb-5">
              <ErrorState error={logout.error} />
            </div>
          ) : null}
          <Outlet context={user} />
        </main>
      </div>
    </div>
  );
}
export function AdminOnly() {
  const user = useUser();
  return user.role === "admin" ? (
    <Outlet context={user} />
  ) : (
    <Navigate to="/app/orders" replace />
  );
}
export function WorkspaceIndex() {
  const user = useUser();
  return (
    <Navigate
      to={user.role === "admin" ? "/app/dashboard" : "/app/orders"}
      replace
    />
  );
}
