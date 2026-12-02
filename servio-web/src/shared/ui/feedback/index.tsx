import { Alert, Button, CircularProgress, Skeleton } from "@mui/material";
import { RefreshRounded, SearchOffRounded } from "@mui/icons-material";
import { getErrorMessage } from "../../../components/apiServices";
export function Loading({ full = false }: { full?: boolean }) {
  return (
    <div
      className={`loading-state ${full ? "min-h-screen" : ""}`}
      role="status"
    >
      <CircularProgress size={28} />
      <span>Getting things ready…</span>
    </div>
  );
}
export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading content">
      <Skeleton variant="rounded" height={70} />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {[1, 2, 3, 4].map((key) => (
          <Skeleton key={key} variant="rounded" height={125} />
        ))}
      </div>
      <Skeleton variant="rounded" height={340} />
    </div>
  );
}
export function ErrorState({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <Alert
      severity="error"
      action={
        retry ? (
          <Button
            color="inherit"
            size="small"
            onClick={retry}
            startIcon={<RefreshRounded />}
          >
            Retry
          </Button>
        ) : undefined
      }
    >
      {getErrorMessage(error)}
    </Alert>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <SearchOffRounded />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
