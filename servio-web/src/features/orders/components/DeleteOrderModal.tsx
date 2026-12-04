import ConfirmDelete from "../../../shared/ui/modal/ConfirmDelete";
import { shortId } from "../../../shared/utils/format";
import { useDeleteOrder } from "../api/useOrderMutations";
import type { Order } from "../types/order.types";
export default function DeleteOrderModal({
  order,
  onClose,
  onDeleted,
}: {
  order: Order;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const mutation = useDeleteOrder();
  return (
    <ConfirmDelete
      open
      title="Delete this order?"
      description={
        "Order " +
        (order.orderNumber ? `#${order.orderNumber}` : shortId(order._id)) +
        " will be permanently deleted. This also removes it from dashboard totals."
      }
      pending={mutation.isPending}
      error={mutation.error}
      onClose={onClose}
      onConfirm={() => mutation.mutate(order._id, { onSuccess: onDeleted })}
    />
  );
}
