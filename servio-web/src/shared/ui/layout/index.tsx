import { useState } from "react";
import { Drawer } from "@mui/material";
import { Outlet } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useLogout } from "../../../features/auth/api/useLogout";
import { ErrorState } from "../feedback";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
export default function Layout() {
  const user = useCurrentUser();
  const logout = useLogout();
  const [mobile, setMobile] = useState(false);
  return (
    <div className="workspace">
      <div className="desktop-sidebar">
        <Sidebar user={user} onNavigate={() => setMobile(false)} />
      </div>
      <Drawer
        open={mobile}
        onClose={() => setMobile(false)}
        slotProps={{ paper: { sx: { width: 252 } } }}
      >
        <Sidebar user={user} onNavigate={() => setMobile(false)} />
      </Drawer>
      <div className="workspace-body">
        <Topbar
          user={user}
          onOpenNavigation={() => setMobile(true)}
          logout={logout}
        />
        <main id="main-content" className="workspace-main">
          {logout.isError && (
            <div className="mb-5">
              <ErrorState error={logout.error} />
            </div>
          )}
          <Outlet context={user} />
        </main>
      </div>
    </div>
  );
}
