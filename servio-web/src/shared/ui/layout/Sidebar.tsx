import { route } from "../../../components/routes/route";
import { Button } from "@mui/material";
import {
  DashboardRounded,
  ReceiptLongRounded,
  RestaurantMenuRounded,
  OpenInNewRounded,
  RestaurantRounded,
} from "@mui/icons-material";
import { Link, NavLink } from "react-router-dom";
import type { User } from "../../../features/auth/types/auth.types";
import Brand from "../brand";
export default function Sidebar({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: () => void;
}) {
  const links = [
    ...(user.role === "admin"
      ? [
          {
            to: route.dashboardPath,
            title: "Overview",
            icon: <DashboardRounded />,
          },
        ]
      : []),
    { to: route.ordersPath, title: "Orders", icon: <ReceiptLongRounded /> },
    ...(user.role === "admin"
      ? [
          {
            to: route.menuPath,
            title: "Menu management",
            icon: <RestaurantMenuRounded />,
          },
        ]
      : []),
  ];
  return (
    <aside className="sidebar-inner">
      <Link
        to={user.role === "admin" ? route.dashboardPath : route.ordersPath}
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
            onClick={() => onNavigate()}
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
            to={route.homePath}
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
}
