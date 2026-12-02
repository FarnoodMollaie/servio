import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "../../shared/ui/errorBoundary";
import { Loading } from "../../shared/ui/feedback";
export default function RouteBoundary() {
  const location = useLocation();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ErrorBoundary key={location.pathname}>
        <Suspense fallback={<Loading full />}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
