import {
  ReceiptLongRounded,
  PaymentsOutlined,
  ShoppingBagOutlined,
} from "@mui/icons-material";
import type { Order } from "../types/order.types";
import { orderItemCount, orderTotal } from "../utils/orderTotals";
import { money } from "../../../shared/utils/format";
export default function OrderMetrics({ orders }: { orders: Order[] }) {
  const sum = orders.reduce((total, order) => total + orderTotal(order), 0);
  return (
    <div className="order-metrics">
      <div>
        <span className="metric-small-icon">
          <ReceiptLongRounded />
        </span>
        <div>
          <span>Orders in view</span>
          <strong>{orders.length}</strong>
        </div>
      </div>
      <div>
        <span className="metric-small-icon gold">
          <PaymentsOutlined />
        </span>
        <div>
          <span>Order value on this page</span>
          <strong>{money(sum)}</strong>
        </div>
      </div>
      <div>
        <span className="metric-small-icon blue">
          <ShoppingBagOutlined />
        </span>
        <div>
          <span>Items on this page</span>
          <strong>
            {orders.reduce((count, order) => count + orderItemCount(order), 0)}
          </strong>
        </div>
      </div>
    </div>
  );
}
