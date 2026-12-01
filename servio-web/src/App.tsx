import { Component, lazy, Suspense } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Button } from "@mui/material";
import { AdminOnly, Workspace, WorkspaceIndex } from "./components/Workspace";
import { Brand, EmptyState, Loading } from "./components/Common";

const PublicMenu = lazy(() => import("./pages/PublicMenu"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Orders = lazy(() => import("./pages/Orders"));
const MenuManagement = lazy(() => import("./pages/MenuManagement"));
class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Servio rendering error", error, info.componentStack);
  }
  render() {
    return this.state.failed ? (
      <div className="mx-auto max-w-xl p-8">
        <Brand />
        <EmptyState
          title="This page needs a fresh start"
          description="Please reload the page to try again."
          action={
            <Button
              variant="contained"
              onClick={() => window.location.reload()}
            >
              Reload page
            </Button>
          }
        />
      </div>
    ) : (
      this.props.children
    );
  }
}
export default function App() {
  const location = useLocation();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ErrorBoundary key={location.pathname}>
        <Suspense fallback={<Loading full />}>
          <Routes>
            <Route path="/" element={<PublicMenu />} />
            <Route path="/menu" element={<PublicMenu />} />
            <Route path="/login" element={<Login />} />
            <Route path="/app" element={<Workspace />}>
              <Route index element={<WorkspaceIndex />} />
              <Route path="orders" element={<Orders />} />
              <Route element={<AdminOnly />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="menu" element={<MenuManagement />} />
              </Route>
            </Route>
            <Route
              path="*"
              element={
                <div className="mx-auto max-w-xl p-8">
                  <Brand />
                  <EmptyState
                    title="A little off the menu"
                    description="The page you’re looking for doesn’t exist."
                    action={
                      <Button variant="contained" component={Link} to="/">
                        Back to the menu
                      </Button>
                    }
                  />
                </div>
              }
            />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
