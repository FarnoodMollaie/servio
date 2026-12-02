import {
  ReceiptLongRounded,
  PaymentsOutlined,
  ShoppingBagOutlined,
} from "@mui/icons-material";
import type { Order } from "../types/order.types";
import { orderItemCount, orderTotal } from "../utils/orderTotals";
import { money } from "../../../shared/utils/format";
export default function OrderMetrics({ orders }: { orders: Order[] }) {
  const filtered = orders;
  const sum = orders.reduce((total, order) => total + orderTotal(order), 0);
  return (
    <div className="order-metrics">
      <div>
        <span className="metric-small-icon">
          <ReceiptLongRounded />
        </span>
        <div>
          <span>Orders in view</span>
          <strong>{filtered.length}</strong>
        </div>
      </div>
      <div>
        <span className="metric-small-icon gold">
          <PaymentsOutlined />
        </span>
        <div>
          <span>Total order value</span>
          <strong>{money(sum)}</strong>
        </div>
      </div>
      <div>
        <span className="metric-small-icon blue">
          <ShoppingBagOutlined />
        </span>
        <div>
          <span>Items ordered</span>
          <strong>
            {filtered.reduce(
              (count, order) => count + orderItemCount(order),
              0,
            )}
          </strong>
        </div>
      </div>
    </div>
  );
}
