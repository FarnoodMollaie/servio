import { Avatar, IconButton, Tooltip } from "@mui/material";
import {
  LogoutRounded,
  MenuRounded,
  ChevronRightRounded,
} from "@mui/icons-material";
import { useLocation } from "react-router-dom";
import type { User } from "../../../features/auth/types/auth.types";
import { route } from "../../../components/routes/route";
interface Props {
  user: User;
  onOpenNavigation: () => void;
  logout: { isPending: boolean; mutate: () => void };
}
export default function Topbar({ user, onOpenNavigation, logout }: Props) {
  const location = useLocation();
  const title =
    {
      [route.dashboardPath]: "Overview",
      [route.ordersPath]: "Orders",
      [route.menuPath]: "Menu management",
      [route.userManagementPath]: "User management",
    }[location.pathname] ?? "Workspace";
  return (
    <header className="topbar">
      <div className="flex min-w-0 items-center gap-3">
        <IconButton
          className="mobile-menu"
          aria-label="Open navigation"
          onClick={() => onOpenNavigation()}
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
  );
}
