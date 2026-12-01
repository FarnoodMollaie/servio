import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import {
  AddRounded,
  CloseRounded,
  DeleteOutlineRounded,
  RemoveRounded,
} from "@mui/icons-material";
import { api, useMenu } from "../lib/api";
import { groupItems, money, shortId } from "../lib/format";
import { orderFormSchema } from "../lib/schemas";
import type { MenuItem, Order } from "../lib/schemas";
import { ErrorState } from "./Common";

type Line = { title: string; price: number; quantity: number };
export default function OrderEditor({
  order,
  onClose,
  onSaved,
}: {
  order: Order | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const menu = useMenu();
  const [lines, setLines] = useState<Line[]>(
    order ? groupItems(order.orderItems) : [],
  );
  const [validation, setValidation] = useState("");
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () => {
      const result = orderFormSchema.safeParse({
        orderItems: lines.flatMap(({ title, price, quantity }) =>
          Array.from({ length: quantity }, () => ({ title, price })),
        ),
      });
      if (!result.success) throw new Error(result.error.issues[0].message);
      if (order) await api.patch(`/orders/${order._id}`, result.data);
      else await api.post("/orders", result.data);
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["orders"] });
      onSaved(order ? "Order updated." : "Order created.");
      onClose();
    },
  });
  function add(item: MenuItem) {
    setValidation("");
    setLines((previous) => {
      const index = previous.findIndex(
        (line) => line.title === item.title && line.price === item.price,
      );
      return index === -1
        ? [...previous, { title: item.title, price: item.price, quantity: 1 }]
        : previous.map((line, i) =>
            i === index
              ? { ...line, quantity: Math.min(500, line.quantity + 1) }
              : line,
          );
    });
  }
  function change(index: number, quantity: number) {
    setLines((previous) =>
      previous.map((line, i) =>
        i === index
          ? { ...line, quantity: Math.min(500, Math.max(1, quantity)) }
          : line,
      ),
    );
  }
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!lines.length) {
      setValidation("Add at least one menu item to the order.");
      return;
    }
    mutation.mutate();
  }
  const total = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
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
            <h2>
              {order
                ? `Edit order ${shortId(order._id)}`
                : "Create a new order"}
            </h2>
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
          <div className="order-lines">
            {!lines.length ? (
              <div className="order-lines-empty">
                <AddRounded />
                <p>Your order starts here</p>
                <span>Choose an item from the menu above.</span>
              </div>
            ) : (
              lines.map((line, index) => (
                <div
                  className="order-line"
                  key={JSON.stringify([line.title, line.price])}
                >
                  <div className="min-w-0 flex-1">
                    <strong>{line.title}</strong>
                    <span>{money(line.price)} each</span>
                  </div>
                  <div className="quantity-control">
                    <IconButton
                      size="small"
                      aria-label={`Decrease ${line.title} quantity`}
                      disabled={mutation.isPending || line.quantity <= 1}
                      onClick={() => change(index, line.quantity - 1)}
                    >
                      <RemoveRounded fontSize="small" />
                    </IconButton>
                    <span aria-live="polite">{line.quantity}</span>
                    <IconButton
                      size="small"
                      aria-label={`Increase ${line.title} quantity`}
                      disabled={mutation.isPending || line.quantity >= 500}
                      onClick={() => change(index, line.quantity + 1)}
                    >
                      <AddRounded fontSize="small" />
                    </IconButton>
                  </div>
                  <strong className="line-total">
                    {money(line.price * line.quantity)}
                  </strong>
                  <IconButton
                    size="small"
                    aria-label={`Remove ${line.title}`}
                    disabled={mutation.isPending}
                    onClick={() =>
                      setLines((previous) =>
                        previous.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </div>
              ))
            )}
          </div>
          <div className="order-summary">
            <span>
              {lines.reduce((sum, line) => sum + line.quantity, 0)} items
              <span className="mx-2">·</span>Order total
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
            {mutation.isPending
              ? "Saving…"
              : order
                ? "Save changes"
                : "Create order"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
