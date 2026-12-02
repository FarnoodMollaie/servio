import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { CloseRounded } from "@mui/icons-material";
import { ErrorState } from "../../../shared/ui/feedback";
import { menuFormSchema } from "../types/menu.schema";
import type { MenuItem } from "../types/menu.types";
import { useSaveMenuItem } from "../api/useMenuMutations";
export default function MenuForm({
  item,
  onClose,
  onSaved,
}: {
  item: MenuItem | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useSaveMenuItem(item);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = menuFormSchema.safeParse({
      title,
      description,
      price: price.trim() === "" ? NaN : Number(price),
    });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [
            issue.path[0],
            issue.path[0] === "price" && !price.trim()
              ? "Enter a price."
              : issue.message,
          ]),
        ),
      );
      return;
    }
    setErrors({});
    mutation.mutate(result.data, {
      onSuccess: () => {
        onSaved(item ? "Menu item updated." : "Menu item added.");
        onClose();
      },
    });
  }
  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="menu-editor-title"
    >
      <form onSubmit={submit} noValidate>
        <DialogTitle id="menu-editor-title" className="dialog-heading">
          <div>
            <span className="section-eyebrow">A PLACE ON THE MENU</span>
            <h2>{item ? "Edit menu item" : "Add a menu item"}</h2>
          </div>
          <IconButton
            aria-label="Close menu editor"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <div className="flex flex-col gap-6 py-3">
            <TextField
              label="Item name"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={Boolean(errors.title)}
              helperText={errors.title}
              required
              autoFocus
              fullWidth
              size="medium"
            />
            <TextField
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              error={Boolean(errors.description)}
              helperText={errors.description}
              required
              multiline
              minRows={3}
              fullWidth
            />
            <TextField
              label="Price"
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              error={Boolean(errors.price)}
              helperText={
                errors.price || "The price shown on your public menu."
              }
              required
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: "any" } }}
              size="medium"
            />
            <p className="m-0 text-sm leading-6 text-slate-500">
              Changes appear on the public menu. Existing orders keep their
              saved prices.
            </p>
            {mutation.isError ? <ErrorState error={mutation.error} /> : null}
          </div>
        </DialogContent>
        <DialogActions className="p-5">
          <Button onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? "Saving…"
              : item
                ? "Save changes"
                : "Add item"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
