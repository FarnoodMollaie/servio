import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { CloseRounded } from "@mui/icons-material";
import { useGetMenuList } from "../../menu/api/useGetMenuList";
import type { MenuItem } from "../../menu/types/menu.types";
import { money } from "../../../shared/utils/format";
import { ErrorState } from "../../../shared/ui/feedback";
import { useOrderForm } from "../hooks/useOrderForm";
import OrderLines from "./OrderLines";
export default function OrderForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const menu = useGetMenuList();
  const { lines, validation, mutation, add, change, remove, submit, total } =
    useOrderForm(onClose, onSaved);
  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="order-editor-title"
    >
      <form onSubmit={submit}>
        <DialogTitle id="order-editor-title" className="dialog-heading">
          <div>
            <span className="section-eyebrow">ORDER WORKSPACE</span>
            <h2>Create a new order</h2>
          </div>
          <IconButton
            aria-label="Close order editor"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <p className="mb-5 text-sm text-slate-500">
            Build the order from your menu. Add items and adjust quantities
            below.
          </p>
          {menu.isError ? (
            <ErrorState error={menu.error} retry={() => void menu.refetch()} />
          ) : (
            <Autocomplete<MenuItem>
              options={menu.data ?? []}
              loading={menu.isPending}
              value={null}
              getOptionLabel={(item) => `${item.title} · ${money(item.price)}`}
              isOptionEqualToValue={(a, b) => a._id === b._id}
              onChange={(_, item) => {
                if (item) add(item);
              }}
              noOptionsText="No menu items available"
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Add a menu item"
                  placeholder="Search the menu…"
                />
              )}
              disabled={mutation.isPending}
            />
          )}
          {menu.data?.length === 0 ? (
            <Alert severity="info" className="mt-3">
              Your menu is empty. Ask an administrator to add items first.
            </Alert>
          ) : null}
          <OrderLines
            lines={lines}
            pending={mutation.isPending}
            onChange={change}
            onRemove={remove}
          />
          <div className="order-summary">
            <span>
              {lines.reduce((sum, line) => sum + line.quantity, 0)} items
              <span className="mx-2">·</span>Estimated total
            </span>
            <strong>{money(total)}</strong>
          </div>
          {validation ? (
            <Alert severity="error" className="mt-4">
              {validation}
            </Alert>
          ) : null}
          {mutation.isError ? (
            <div className="mt-4">
              <ErrorState error={mutation.error} />
            </div>
          ) : null}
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
            {mutation.isPending ? "Saving…" : "Create order"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
