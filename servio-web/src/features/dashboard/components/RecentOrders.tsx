import { route } from "../../../components/routes/route";
import { Link } from "react-router-dom";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { Order } from "../../orders/types/order.types";
import { dateTime, money, shortId } from "../../../shared/utils/format";
import { groupItems, orderTotal } from "../../orders/utils/orderTotals";
import { EmptyState } from "../../../shared/ui/feedback";
export default function RecentOrders({
  orders,
  days,
  onEdit,
}: {
  orders: Order[];
  days: number;
  onEdit: (order: Order) => void;
}) {
  return (
    <section className="panel recent-panel">
      <div className="panel-heading">
        <div>
          <h2>Recent orders</h2>
          <p>The latest orders from the last {days} days.</p>
        </div>
        <Button
          component={Link}
          to={route.ordersPath}
          size="small"
          variant="outlined"
        >
          View all orders
        </Button>
      </div>
      {orders.length ? (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Items</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Order value</TableCell>
                <TableCell align="right">Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id} hover>
                  <TableCell>
                    <button className="order-id" onClick={() => onEdit(order)}>
                      {order.orderNumber
                        ? `#${order.orderNumber}`
                        : shortId(order._id)}
                    </button>
                  </TableCell>
                  <TableCell className="order-items-cell">
                    <span>
                      {groupItems(order.orderItems)
                        .map((item) => `${item.quantity} × ${item.title}`)
                        .join(", ") || "No items"}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {dateTime(order.createdAt)}
                  </TableCell>
                  <TableCell align="right">
                    <strong className="whitespace-nowrap">
                      {money(orderTotal(order))}
                    </strong>
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => onEdit(order)}>
                      View order
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <EmptyState
          title="No orders in this period"
          description="Try a wider date range, or create your first order."
        />
      )}
    </section>
  );
}
