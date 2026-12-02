import { useState } from "react";
import { useToast } from "../../../shared/hooks/useToast";
import type { MenuItem } from "../types/menu.types";
import MenuForm from "./MenuForm";
import DeleteMenuModal from "./DeleteMenuModal";
type Dialog =
  { kind: "create" } | { kind: "edit" | "delete"; item: MenuItem } | null;
export function useMenuDialogs() {
  const [dialog, setDialog] = useState<Dialog>(null);
  const { notify, toast } = useToast();
  const close = () => setDialog(null);
  return {
    onAdd: () => setDialog({ kind: "create" }),
    onEdit: (item: MenuItem) => setDialog({ kind: "edit", item }),
    onDelete: (item: MenuItem) => setDialog({ kind: "delete", item }),
    notification: toast,
    dialogs:
      dialog?.kind === "delete" ? (
        <DeleteMenuModal
          item={dialog.item}
          onClose={close}
          onDeleted={() => {
            close();
            notify("Menu item deleted.");
          }}
        />
      ) : (
        dialog && (
          <MenuForm
            item={dialog.kind === "edit" ? dialog.item : null}
            onClose={close}
            onSaved={notify}
          />
        )
      ),
  };
}
