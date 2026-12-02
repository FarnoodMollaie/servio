import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Button } from "@mui/material";
import Brand from "../brand";
import { EmptyState } from "../feedback";
export default class ErrorBoundary extends Component<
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
