import { useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
  Snackbar,
} from "@mui/material";
import {
  RestaurantRounded,
  RefreshRounded,
  SearchOffRounded,
} from "@mui/icons-material";
import { errorMessage } from "../lib/api";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`brand ${light ? "brand-light" : ""}`}>
      <span className="brand-icon">
        <RestaurantRounded fontSize="small" />
      </span>
      servio<span className="brand-dot">.</span>
    </span>
  );
}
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
      {errorMessage(error)}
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
export function ConfirmDelete({
  open,
  title,
  description,
  pending,
  error,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  pending: boolean;
  error: unknown;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="delete-title"
    >
      <DialogTitle id="delete-title">{title}</DialogTitle>
      <DialogContent>
        <p className="text-sm leading-6 text-slate-500">{description}</p>
        {error ? <ErrorState error={error} /> : null}
      </DialogContent>
      <DialogActions className="p-5">
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
          disabled={pending}
        >
          {pending ? "Deleting…" : "Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
export function useToast() {
  const [message, setMessage] = useState("");
  return {
    notify: setMessage,
    toast: (
      <Snackbar
        open={Boolean(message)}
        autoHideDuration={4000}
        onClose={() => setMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setMessage("")}
        >
          {message}
        </Alert>
      </Snackbar>
    ),
  };
}
