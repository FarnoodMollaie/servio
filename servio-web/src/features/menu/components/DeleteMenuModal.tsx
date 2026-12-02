import ConfirmDelete from "../../../shared/ui/modal/ConfirmDelete";
import { useDeleteMenuItem } from "../api/useMenuMutations";
import type { MenuItem } from "../types/menu.types";
export default function DeleteMenuModal({
  item,
  onClose,
  onDeleted,
}: {
  item: MenuItem;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const mutation = useDeleteMenuItem();
  return (
    <ConfirmDelete
      open
      title="Delete this menu item?"
      description={
        "“" +
        item.title +
        "” will be removed from the public menu. Existing orders will keep their saved items."
      }
      pending={mutation.isPending}
      error={mutation.error}
      onClose={onClose}
      onConfirm={() => mutation.mutate(item._id, { onSuccess: onDeleted })}
    />
  );
}
