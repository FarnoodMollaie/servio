import { useState } from "react";
import { useToast } from "../../../shared/hooks/useToast";
import type { Order } from "../types/order.types";
import OrderDetails from "./OrderDetails";
import OrderForm from "./OrderForm";
import DeleteOrderModal from "./DeleteOrderModal";
type Dialog =
  { kind: "create" } | { kind: "edit" | "delete"; order: Order } | null;
export function useOrderDialogs() {
  const [dialog, setDialog] = useState<Dialog>(null);
  const { notify, toast } = useToast();
  const close = () => setDialog(null);
  return {
    onAdd: () => setDialog({ kind: "create" }),
    onEdit: (order: Order) => setDialog({ kind: "edit", order }),
    onDelete: (order: Order) => setDialog({ kind: "delete", order }),
    notification: toast,
    dialogs:
      dialog?.kind === "delete" ? (
        <DeleteOrderModal
          order={dialog.order}
          onClose={close}
          onDeleted={() => {
            close();
            notify("Order deleted.");
          }}
        />
      ) : dialog?.kind === "edit" ? (
        <OrderDetails order={dialog.order} onClose={close} onSaved={notify} />
      ) : (
        dialog && <OrderForm onClose={close} onSaved={notify} />
      ),
  };
}
