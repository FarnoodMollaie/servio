import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { ErrorState } from "../feedback";
export default function ConfirmDelete({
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
