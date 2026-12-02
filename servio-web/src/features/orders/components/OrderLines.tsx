import { IconButton } from "@mui/material";
import {
  AddRounded,
  RemoveRounded,
  DeleteOutlineRounded,
} from "@mui/icons-material";
import { money } from "../../../shared/utils/format";
import type { OrderLine } from "../types/order.types";
interface Props {
  lines: OrderLine[];
  pending: boolean;
  onChange: (index: number, quantity: number) => void;
  onRemove: (index: number) => void;
}
export default function OrderLines({
  lines,
  pending,
  onChange,
  onRemove,
}: Props) {
  return (
    <div className="order-lines">
      {!lines.length ? (
        <div className="order-lines-empty">
          <AddRounded />
          <p>Your order starts here</p>
          <span>Choose an item from the menu above.</span>
        </div>
      ) : (
        lines.map((line, index) => (
          <div className="order-line" key={line.menuItemId}>
            <div className="min-w-0 flex-1">
              <strong>{line.title}</strong>
              <span>{money(line.unitPrice)} each</span>
            </div>
            <div className="quantity-control">
              <IconButton
                size="small"
                aria-label={`Decrease ${line.title} quantity`}
                disabled={pending || line.quantity <= 1}
                onClick={() => onChange(index, line.quantity - 1)}
              >
                <RemoveRounded fontSize="small" />
              </IconButton>
              <span aria-live="polite">{line.quantity}</span>
              <IconButton
                size="small"
                aria-label={`Increase ${line.title} quantity`}
                disabled={pending || line.quantity >= 500}
                onClick={() => onChange(index, line.quantity + 1)}
              >
                <AddRounded fontSize="small" />
              </IconButton>
            </div>
            <strong className="line-total">
              {money(line.unitPrice * line.quantity)}
            </strong>
            <IconButton
              size="small"
              aria-label={`Remove ${line.title}`}
              disabled={pending}
              onClick={() => onRemove(index)}
            >
              <DeleteOutlineRounded fontSize="small" />
            </IconButton>
          </div>
        ))
      )}
    </div>
  );
}
