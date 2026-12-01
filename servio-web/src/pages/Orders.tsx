import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import {
  AddRounded,
  DownloadRounded,
  SearchRounded,
  EditOutlined,
  DeleteOutlineRounded,
  ReceiptLongRounded,
  PaymentsOutlined,
  ShoppingBagOutlined,
  RefreshRounded,
} from "@mui/icons-material";
import { api, useOrders } from "../lib/api";
import {
  dateTime,
  downloadOrders,
  groupItems,
  money,
  orderTotal,
  shortId,
} from "../lib/format";
import type { Order } from "../lib/schemas";
import {
  ConfirmDelete,
  EmptyState,
  ErrorState,
  PageSkeleton,
  useToast,
} from "../components/Common";
import OrderEditor from "../components/OrderEditor";

export default function Orders() {
  const orders = useOrders();
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(0);
  const [editor, setEditor] = useState<{ order: Order | null } | null>(null);
  const [deleting, setDeleting] = useState<Order | null>(null);
  const client = useQueryClient();
  const { notify, toast } = useToast();
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/orders/${id}`),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["orders"] });
      setDeleting(null);
      notify("Order deleted.");
    },
  });
  const filtered = useMemo(() => {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    if (period !== "today")
      cutoff.setDate(cutoff.getDate() - Number(period) + 1);
    return (orders.data ?? [])
      .filter(
        (order) =>
          (period === "all" ||
            Boolean(order.createdAt && new Date(order.createdAt) >= cutoff)) &&
          `${order._id} ${order.orderItems.map((item) => item.title).join(" ")}`
            .toLowerCase()
            .includes(search.toLowerCase().replace(/^#/, "")),
      )
      .sort((a, b) =>
        sort === "value"
          ? orderTotal(b) - orderTotal(a)
          : sort === "oldest"
            ? (a.createdAt ?? "").localeCompare(b.createdAt ?? "")
            : (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
      );
  }, [orders.data, period, search, sort]);
  if (orders.isPending) return <PageSkeleton />;
  if (orders.isError)
    return (
      <ErrorState error={orders.error} retry={() => void orders.refetch()} />
    );
  const sum = filtered.reduce((total, order) => total + orderTotal(order), 0);
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / 10) - 1),
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="section-eyebrow">KEEP THINGS MOVING</span>
          <h1>Orders</h1>
          <p>A little organization for every order.</p>
        </div>
        <div className="page-actions">
          <Button
            variant="outlined"
            startIcon={<DownloadRounded />}
            disabled={!filtered.length}
            onClick={() => downloadOrders(filtered)}
          >
            Export
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setEditor({ order: null })}
          >
            New order
          </Button>
        </div>
      </div>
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
                (count, order) => count + order.orderItems.length,
                0,
              )}
            </strong>
          </div>
        </div>
      </div>
      <section className="panel">
        <div className="panel-toolbar">
          <TextField
            placeholder="Search orders or items…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            className="search-field"
            slotProps={{
              htmlInput: { "aria-label": "Search orders" },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <div className="flex flex-wrap items-center gap-3">
            <TextField
              select
              value={period}
              onChange={(event) => {
                setPeriod(event.target.value);
                setPage(0);
              }}
              slotProps={{
                select: {
                  inputProps: { "aria-label": "Filter orders by date" },
                },
              }}
            >
              <MenuItem value="all">All time</MenuItem>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="7">Last 7 days</MenuItem>
              <MenuItem value="30">Last 30 days</MenuItem>
            </TextField>
            <TextField
              select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(0);
              }}
              slotProps={{
                select: { inputProps: { "aria-label": "Sort orders" } },
              }}
            >
              <MenuItem value="newest">Newest first</MenuItem>
              <MenuItem value="oldest">Oldest first</MenuItem>
              <MenuItem value="value">Highest value</MenuItem>
            </TextField>
            <Tooltip title="Refresh orders">
              <IconButton
                aria-label="Refresh orders"
                onClick={() => void orders.refetch()}
                disabled={orders.isFetching}
              >
                <RefreshRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>
        </div>
        {filtered.length ? (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order</TableCell>
                    <TableCell>Items</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered
                    .slice(currentPage * 10, currentPage * 10 + 10)
                    .map((order) => (
                      <TableRow hover key={order._id}>
                        <TableCell>
                          <button
                            className="order-id"
                            onClick={() => setEditor({ order })}
                          >
                            {shortId(order._id)}
                          </button>
                          <span className="cell-secondary">
                            {order.orderItems.length}{" "}
                            {order.orderItems.length === 1 ? "item" : "items"}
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
                        <TableCell align="right">
                          <strong className="whitespace-nowrap">
                            {money(orderTotal(order))}
                          </strong>
                        </TableCell>
                        <TableCell align="right" className="whitespace-nowrap">
                          <Tooltip title="Edit order">
                            <IconButton
                              size="small"
                              aria-label={`Edit order ${shortId(order._id)}`}
                              onClick={() => setEditor({ order })}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete order">
                            <IconButton
                              size="small"
                              aria-label={`Delete order ${shortId(order._id)}`}
                              onClick={() => {
                                remove.reset();
                                setDeleting(order);
                              }}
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
            <TablePagination
              component="div"
              count={filtered.length}
              page={currentPage}
              onPageChange={(_, next) => setPage(next)}
              rowsPerPage={10}
              rowsPerPageOptions={[10]}
            />
          </>
        ) : (
          <EmptyState
            title={
              search || period !== "all"
                ? "No matching orders"
                : "Ready for your first order?"
            }
            description={
              search || period !== "all"
                ? "Try another search or a different date range."
                : "Create an order and keep the kitchen moving."
            }
            action={
              <Button
                variant="contained"
                startIcon={<AddRounded />}
                onClick={() => setEditor({ order: null })}
              >
                New order
              </Button>
            }
          />
        )}
      </section>
      <p className="data-footnote">
        Order values are based on saved item prices. Orders refresh every 30
        seconds.
      </p>
      {editor ? (
        <OrderEditor
          order={editor.order}
          onClose={() => setEditor(null)}
          onSaved={notify}
        />
      ) : null}
      <ConfirmDelete
        open={Boolean(deleting)}
        title="Delete this order?"
        description={`Order ${deleting ? shortId(deleting._id) : ""} will be permanently deleted. This also removes it from dashboard totals.`}
        pending={remove.isPending}
        error={remove.error}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting._id);
        }}
      />
      {toast}
    </>
  );
}
