import { useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
} from "@mui/material";
import { CloseRounded } from "@mui/icons-material";
import { ErrorState } from "../../../shared/ui/feedback";
import { dateTime, money, shortId } from "../../../shared/utils/format";
import { useUpdateOrderStatus } from "../api/useOrderMutations";
import { groupItems, orderItemCount } from "../utils/orderTotals";
import type { Order } from "../types/order.types";
interface Props {
  order: Order;
  onClose: () => void;
  onSaved: (message: string) => void;
}
export default function OrderDetails({ order, onClose, onSaved }: Props) {
  const [completed, setCompleted] = useState(order.completed);
  const mutation = useUpdateOrderStatus(order._id);
  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate(
      { completed },
      {
        onSuccess: () => {
          onSaved(completed ? "Order completed." : "Order reopened.");
          onClose();
        },
      },
    );
  }
  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="order-details-title"
    >
      <form onSubmit={submit}>
        <DialogTitle id="order-details-title" className="dialog-heading">
          <div>
            <span className="section-eyebrow">ORDER DETAILS</span>
            <h2>
              Order{" "}
              {order.orderNumber ? `#${order.orderNumber}` : shortId(order._id)}
            </h2>
          </div>
          <IconButton
            aria-label="Close order details"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <p className="text-sm text-slate-500">
            Created {dateTime(order.createdAt)}
          </p>
          <div className="order-lines">
            {groupItems(order.orderItems).map((item) => (
              <div
                className="order-line"
                key={JSON.stringify([
                  item.menuItemId,
                  item.title,
                  item.unitPrice,
                ])}
              >
                <div className="min-w-0 flex-1">
                  <strong>{item.title}</strong>
                  <span>
                    {item.quantity} × {money(item.unitPrice)} each
                  </span>
                </div>
                <strong>{money(item.quantity * item.unitPrice)}</strong>
              </div>
            ))}
          </div>
          <div className="order-summary">
            <span>{orderItemCount(order)} items · Order total</span>
            <strong>{money(order.totalPrice)}</strong>
          </div>
          <div className="mt-5">
            <FormControlLabel
              control={
                <Switch
                  checked={completed}
                  onChange={(_, checked) => setCompleted(checked)}
                  disabled={mutation.isPending}
                />
              }
              label="Completed"
            />
            <p className="m-0 text-sm text-slate-500">
              {completed
                ? "This order is complete."
                : "This order is still open."}
            </p>
          </div>
          {mutation.isError && (
            <div className="mt-4">
              <ErrorState error={mutation.error} />
            </div>
          )}
        </DialogContent>
        <DialogActions className="p-5">
          <Button onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending || completed === order.completed}
          >
            {mutation.isPending ? "Saving…" : "Save changes"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
