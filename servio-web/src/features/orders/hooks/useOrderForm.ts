import { useState } from "react";
import type { FormEvent } from "react";
import type { MenuItem } from "../../menu/types/menu.types";
import type { OrderLine } from "../types/order.types";
import { useCreateOrder } from "../api/useOrderMutations";
export function useOrderForm(
  onClose: () => void,
  onSaved: (message: string) => void,
) {
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [validation, setValidation] = useState("");
  const mutation = useCreateOrder();
  function add(item: MenuItem) {
    setValidation("");
    setLines((previous) => {
      const index = previous.findIndex((line) => line.menuItemId === item._id);
      return index < 0
        ? [
            ...previous,
            {
              menuItemId: item._id,
              title: item.title,
              unitPrice: item.price,
              quantity: 1,
            },
          ]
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
  function remove(index: number) {
    setLines((previous) => previous.filter((_, i) => i !== index));
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!lines.length) {
      setValidation("Add at least one menu item to the order.");
      return;
    }
    mutation.mutate(
      {
        orderItems: lines.map(({ menuItemId, quantity }) => ({
          menuItemId,
          quantity,
        })),
      },
      {
        onSuccess: () => {
          onSaved("Order created.");
          onClose();
        },
      },
    );
  }
  return {
    lines,
    validation,
    mutation,
    add,
    change,
    remove,
    submit,
    total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
  };
}
