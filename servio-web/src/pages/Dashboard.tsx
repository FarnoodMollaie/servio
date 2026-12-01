import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import {
  AddRounded,
  CalendarTodayOutlined,
  ReceiptLongOutlined,
  PaymentsOutlined,
  RestaurantMenuRounded,
  ShoppingBagOutlined,
  TrendingUpRounded,
  TrendingDownRounded,
  RefreshRounded,
} from "@mui/icons-material";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMenu, useOrders } from "../lib/api";
import {
  dateTime,
  groupItems,
  money,
  orderTotal,
  shortId,
} from "../lib/format";
import type { Order } from "../lib/schemas";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
  useToast,
} from "../components/Common";
import OrderEditor from "../components/OrderEditor";

const colors = ["#23805c", "#9cbd77", "#e3b976", "#85b3b0", "#dbe5d8"];
function Trend({
  current,
  previous,
  days,
}: {
  current: number;
  previous: number;
  days: number;
}) {
  if (!previous)
    return <span className="metric-context">No orders in previous period</span>;
  const change = ((current - previous) / previous) * 100;
  return (
    <span className={`metric-trend ${change < 0 ? "negative" : ""}`}>
      {change < 0 ? <TrendingDownRounded /> : <TrendingUpRounded />}
      <strong>{Math.abs(change).toFixed(1)}%</strong>
      <span>vs. previous {days} days</span>
    </span>
  );
}
export default function Dashboard() {
  const orders = useOrders();
  const menu = useMenu();
  const [days, setDays] = useState(7);
  const [chartMetric, setChartMetric] = useState<"value" | "orders">("value");
  const [editor, setEditor] = useState<{ order: Order | null } | null>(null);
  const { notify, toast } = useToast();
  const summary = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - days + 1);
    const previousStart = new Date(start);
    previousStart.setDate(start.getDate() - days);
    const now = Date.now();
    const current = (orders.data ?? []).filter(
      (order) =>
        order.createdAt &&
        new Date(order.createdAt) >= start &&
        new Date(order.createdAt).getTime() <= now,
    );
    const previous = (orders.data ?? []).filter(
      (order) =>
        order.createdAt &&
        new Date(order.createdAt) >= previousStart &&
        new Date(order.createdAt) < start,
    );
    const total = current.reduce((sum, order) => sum + orderTotal(order), 0);
    const previousTotal = previous.reduce(
      (sum, order) => sum + orderTotal(order),
      0,
    );
    const popular = new Map<string, number>();
    const key = (date: Date) =>
      `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    const buckets = new Map<
      string,
      { date: string; value: number; orders: number }
    >();
    for (let i = 0; i < days; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      buckets.set(key(date), {
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        value: 0,
        orders: 0,
      });
    }
    current.forEach((order) => {
      order.orderItems.forEach((item) =>
        popular.set(item.title, (popular.get(item.title) ?? 0) + 1),
      );
      const bucket = buckets.get(key(new Date(order.createdAt!)));
      if (bucket) {
        bucket.orders++;
        bucket.value += orderTotal(order);
      }
    });
    const ranked = [...popular]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
    const top =
      ranked.length > 5
        ? [
            ...ranked.slice(0, 4),
            {
              name: "Other items",
              value: ranked.slice(4).reduce((sum, item) => sum + item.value, 0),
            },
          ]
        : ranked;
    return {
      current,
      previous,
      total,
      previousTotal,
      average: current.length ? total / current.length : 0,
      previousAverage: previous.length ? previousTotal / previous.length : 0,
      chart: [...buckets.values()],
      top,
      items: current.reduce((sum, order) => sum + order.orderItems.length, 0),
      recent: [...current]
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
        .slice(0, 5),
    };
  }, [orders.data, days]);
  if (orders.isPending || menu.isPending) return <PageSkeleton />;
  if (orders.isError)
    return (
      <ErrorState error={orders.error} retry={() => void orders.refetch()} />
    );
  const metrics = [
    {
      label: "Total order value",
      value: money(summary.total),
      icon: <PaymentsOutlined />,
      color: "",
      current: summary.total,
      previous: summary.previousTotal,
    },
    {
      label: "Total orders",
      value: summary.current.length.toLocaleString(),
      icon: <ReceiptLongOutlined />,
      color: "blue",
      current: summary.current.length,
      previous: summary.previous.length,
    },
    {
      label: "Average order value",
      value: money(summary.average),
      icon: <ShoppingBagOutlined />,
      color: "gold",
      current: summary.average,
      previous: summary.previousAverage,
    },
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="section-eyebrow">A FRESH PERSPECTIVE</span>
          <h1>
            Your restaurant, at a glance<span className="heading-dot">.</span>
          </h1>
          <p>Here’s what’s been happening in your restaurant.</p>
        </div>
        <div className="page-actions">
          <TextField
            select
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            slotProps={{
              input: { startAdornment: <InputAdornmentIcon /> },
              select: { inputProps: { "aria-label": "Dashboard date range" } },
            }}
          >
            <MenuItem value={7}>Last 7 days</MenuItem>
            <MenuItem value={30}>Last 30 days</MenuItem>
            <MenuItem value={90}>Last 90 days</MenuItem>
          </TextField>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setEditor({ order: null })}
          >
            New order
          </Button>
        </div>
      </div>
      <div className="dashboard-stats">
        {metrics.map((metric) => (
          <article className="stat-card" key={metric.label}>
            <div className="stat-top">
              <span>{metric.label}</span>
              <span className={`stat-icon ${metric.color}`}>{metric.icon}</span>
            </div>
            <strong className="stat-value">{metric.value}</strong>
            <Trend
              current={metric.current}
              previous={metric.previous}
              days={days}
            />
          </article>
        ))}
        <article className="stat-card">
          <div className="stat-top">
            <span>Menu items</span>
            <span className="stat-icon purple">
              <RestaurantMenuRounded />
            </span>
          </div>
          <strong className="stat-value">
            {menu.isError ? "—" : (menu.data?.length ?? 0)}
          </strong>
          <Link to="/app/menu" className="metric-link">
            Manage your menu
          </Link>
        </article>
      </div>
      {menu.isError ? (
        <div className="mb-5">
          <ErrorState error={menu.error} retry={() => void menu.refetch()} />
        </div>
      ) : null}
      <div className="dashboard-charts">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Order overview</h2>
              <p>A daily look at your restaurant’s activity.</p>
            </div>
            <div className="chart-toggle" aria-label="Chart metric">
              <button
                aria-pressed={chartMetric === "value"}
                className={chartMetric === "value" ? "selected" : ""}
                onClick={() => setChartMetric("value")}
              >
                Value
              </button>
              <button
                aria-pressed={chartMetric === "orders"}
                className={chartMetric === "orders" ? "selected" : ""}
                onClick={() => setChartMetric("orders")}
              >
                Orders
              </button>
            </div>
          </div>
          <div className="chart-value-row">
            <strong>
              {chartMetric === "value"
                ? money(summary.total)
                : summary.current.length}
            </strong>
            <span>over the last {days} days</span>
            <span className="chart-legend">
              <i />
              {chartMetric === "value" ? "Order value" : "Orders"}
            </span>
          </div>
          {summary.current.length ? (
            <div
              className="area-chart"
              role="img"
              aria-label={`Daily ${chartMetric === "value" ? "order value" : "order count"} over the last ${days} days. Total ${chartMetric === "value" ? money(summary.total) : summary.current.length}.`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={summary.chart}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="orderGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#2c8a62"
                        stopOpacity={0.19}
                      />
                      <stop
                        offset="100%"
                        stopColor="#2c8a62"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 5"
                    vertical={false}
                    stroke="#e9eeeb"
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={30}
                    tick={{ fontSize: 12, fill: "#8b968f" }}
                    dy={12}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#8b968f" }}
                    width={65}
                    allowDecimals={chartMetric === "value"}
                    tickFormatter={(value) =>
                      chartMetric === "value"
                        ? new Intl.NumberFormat("en", {
                            notation: "compact",
                          }).format(Number(value))
                        : String(value)
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      border: "1px solid #e4eae5",
                      borderRadius: 10,
                      fontSize: 13,
                    }}
                    formatter={(value) => [
                      chartMetric === "value"
                        ? money(Number(value))
                        : String(value),
                      chartMetric === "value" ? "Order value" : "Orders",
                    ]}
                  />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey={chartMetric}
                    stroke="#27825e"
                    strokeWidth={2.5}
                    fill="url(#orderGradient)"
                    activeDot={{ r: 5, stroke: "#fff", strokeWidth: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="A new chapter starts here"
              description="Your order activity will appear as orders come in."
            />
          )}
        </section>
        <section className="panel popular-panel">
          <div className="panel-heading">
            <div>
              <h2>Popular items</h2>
              <p>What’s finding its way to the table.</p>
            </div>
            <span className="small-pill">{days} days</span>
          </div>
          {summary.top.length ? (
            <>
              <div
                className="donut-chart"
                role="img"
                aria-label={`${summary.items} items ordered. ${summary.top.map((item) => `${item.name}: ${item.value}`).join(", ")}.`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      isAnimationActive={false}
                      data={summary.top}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={66}
                      outerRadius={86}
                      paddingAngle={4}
                      cornerRadius={4}
                      stroke="none"
                    >
                      {summary.top.map((entry, index) => (
                        <Cell key={entry.name} fill={colors[index]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} items`, "Quantity"]}
                      contentStyle={{ borderRadius: 10, fontSize: 13 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{summary.items}</strong>
                  <span>items ordered</span>
                </div>
              </div>
              <div className="popular-legend">
                {summary.top.map((item, index) => (
                  <div key={item.name}>
                    <i style={{ background: colors[index] }} />
                    <span title={item.name}>{item.name}</span>
                    <strong>{item.value}</strong>
                    <span className="popular-percent">
                      {Math.round((item.value / summary.items) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="Favorites in the making"
              description="Your most ordered items will appear here."
            />
          )}
        </section>
      </div>
      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent orders</h2>
            <p>The latest orders from the last {days} days.</p>
          </div>
          <Button
            component={Link}
            to="/app/orders"
            size="small"
            variant="outlined"
          >
            View all orders
          </Button>
        </div>
        {summary.recent.length ? (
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
                {summary.recent.map((order) => (
                  <TableRow key={order._id} hover>
                    <TableCell>
                      <button
                        className="order-id"
                        onClick={() => setEditor({ order })}
                      >
                        {shortId(order._id)}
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
                      <Button size="small" onClick={() => setEditor({ order })}>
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
      <div className="dashboard-footer">
        <span>
          <RefreshRounded />
          Updates every 30 seconds · Last updated{" "}
          {new Date(orders.dataUpdatedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        <span>
          Order value reflects saved prices, before any unrecorded payments.
        </span>
      </div>
      {editor ? (
        <OrderEditor
          order={editor.order}
          onClose={() => setEditor(null)}
          onSaved={notify}
        />
      ) : null}
      {toast}
    </>
  );
}
function InputAdornmentIcon() {
  return (
    <CalendarTodayOutlined sx={{ fontSize: 16, mr: 1.2, color: "#78857d" }} />
  );
}
