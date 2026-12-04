import {
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import { EditOutlined, DeleteOutlineRounded } from "@mui/icons-material";
import type { Order } from "../types/order.types";
import { dateTime, money, shortId } from "../../../shared/utils/format";
import { groupItems, orderItemCount, orderTotal } from "../utils/orderTotals";
interface Props {
  orders: Order[];
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
}
export default function OrderList({ orders, onEdit, onDelete }: Props) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Order</TableCell>
            <TableCell>Items</TableCell>
            <TableCell>Created</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Total</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow hover key={order._id}>
              <TableCell>
                <button className="order-id" onClick={() => onEdit(order)}>
                  {order.orderNumber
                    ? `#${order.orderNumber}`
                    : shortId(order._id)}
                </button>
                <span className="cell-secondary">
                  {orderItemCount(order)}{" "}
                  {orderItemCount(order) === 1 ? "item" : "items"}
                </span>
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
              <TableCell>
                <Chip
                  size="small"
                  label={order.completed ? "Completed" : "Open"}
                  color={order.completed ? "primary" : "default"}
                  variant="outlined"
                />
              </TableCell>
              <TableCell align="right">
                <strong className="whitespace-nowrap">
                  {money(orderTotal(order))}
                </strong>
              </TableCell>
              <TableCell align="right" className="whitespace-nowrap">
                <Tooltip title="Edit order">
                  <IconButton
                    size="small"
                    aria-label={`Edit order ${order.orderNumber ? `#${order.orderNumber}` : shortId(order._id)}`}
                    onClick={() => onEdit(order)}
                  >
                    <EditOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete order">
                  <IconButton
                    size="small"
                    aria-label={`Delete order ${order.orderNumber ? `#${order.orderNumber}` : shortId(order._id)}`}
                    onClick={() => onDelete(order)}
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
