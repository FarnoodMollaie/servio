// Isolated test API. Never used by the app or pointed at a real database.
import { createServer } from "node:http";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
let counter = 100;
let menu = [];
let orders = [];
let users = [];
const secret = "isolated-browser-test-key";
function id() {
  return (++counter).toString(16).padStart(24, "0");
}
function reset() {
  const now = new Date().toISOString();
  users = ["admin", "staff"].map((role) => ({
    _id: id(),
    firstName: "Test",
    lastName: role,
    email: `${role}@servio.test`,
    role,
    password: "test-password",
    createdAt: now,
  }));
  menu = [
    {
      _id: id(),
      title: "Garden salad",
      description: "Seasonal greens and house dressing",
      price: 12,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: id(),
      title: "Grilled chicken",
      description: "Grilled chicken with roasted vegetables",
      price: 24,
      createdAt: now,
      updatedAt: now,
    },
  ];
  orders = [
    {
      _id: id(),
      orderNumber: "ABCDEF123456",
      completed: false,
      totalPrice: 18,
      orderItems: [
        {
          menuItemId: menu[0]._id,
          title: "Garden salad",
          unitPrice: 9,
          quantity: 2,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}
reset();
function token(account) {
  const data = Buffer.from(
    JSON.stringify({
      sub: account._id,
      email: account.email,
      role: account.role,
      type: "access",
      exp: Math.floor(Date.now() / 1000) + 900,
    }),
  ).toString("base64url");
  const unsigned = `eyJhbGciOiJIUzI1NiJ9.${data}`;
  return `${unsigned}.${createHmac("sha256", secret).update(unsigned).digest("base64url")}`;
}
function user(cookie) {
  try {
    const token = cookie
      ?.split(";")
      .map((value) => value.trim())
      .find((value) => value.startsWith("access_token="))
      ?.slice(13);
    const [head, body, signature] = token.split(".");
    const expected = createHmac("sha256", secret)
      .update(`${head}.${body}`)
      .digest();
    const actual = Buffer.from(signature, "base64url");
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
      return null;
    const claims = JSON.parse(Buffer.from(body, "base64url").toString());
    return claims.exp > Date.now() / 1000 ? claims : null;
  } catch {
    return null;
  }
}
createServer(async (req, res) => {
  const send = (status, data, headers = {}) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "http://127.0.0.1:5174",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      Vary: "Origin",
      ...headers,
    });
    res.end(JSON.stringify(data));
  };
  const url = new URL(req.url, "http://localhost");
  if (req.method === "OPTIONS") return send(204, null);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length
    ? JSON.parse(Buffer.concat(chunks).toString())
    : {};
  if (url.pathname === "/__reset") {
    reset();
    return send(200, {});
  }
  if (url.pathname === "/auth/login") {
    const account = users.find(
      (item) => item.email === body.email && item.password === body.password,
    );
    if (!account) return send(401, { message: "Invalid Credentials!" });
    return send(
      200,
      { message: "Logged in successfully!" },
      {
        "Set-Cookie": [
          `access_token=${token(account)}; Path=/; HttpOnly; SameSite=Lax`,
          "refresh_token=test-refresh; Path=/auth; HttpOnly; SameSite=Lax",
        ],
      },
    );
  }
  if (url.pathname === "/auth/logout")
    return send(
      200,
      { message: "Logged out successfully!" },
      {
        "Set-Cookie": [
          "access_token=; Path=/; Max-Age=0; HttpOnly",
          "refresh_token=; Path=/auth; Max-Age=0; HttpOnly",
        ],
      },
    );
  const currentUser = user(req.headers.cookie);
  if (url.pathname === "/users" || url.pathname === "/auth/register") {
    if (!currentUser) return send(401, { message: "Authentication required" });
    if (currentUser.role !== "admin")
      return send(403, { message: "Forbidden" });
    const publicUser = ({ password: _password, ...account }) => account;
    if (url.pathname === "/users" && req.method === "GET")
      return send(200, users.map(publicUser).reverse());
    if (url.pathname === "/auth/register" && req.method === "POST") {
      if (users.some((account) => account.email === body.email))
        return send(409, {
          message: "A user with this email address already exists.",
        });
      const account = {
        _id: id(),
        ...body,
        createdAt: new Date().toISOString(),
      };
      users.push(account);
      return send(201, publicUser(account));
    }
    return send(404, { message: "Not found" });
  }
  if (url.pathname === "/auth/me" && req.method === "GET")
    return currentUser
      ? send(200, {
          _id: currentUser.sub,
          email: currentUser.email,
          role: currentUser.role,
          firstName: "Test",
          lastName: currentUser.role,
        })
      : send(401, { message: "Authentication required" });
  if (url.pathname === "/orders" && req.method === "GET") {
    if (!currentUser) return send(401, { message: "Authentication required" });
    const params = url.searchParams;
    const page = Number(params.get("page") ?? 1);
    const limit = Number(params.get("limit") ?? 10);
    const sortBy = params.get("sortBy") ?? "createdAt";
    const direction = params.get("sortOrder") === "asc" ? 1 : -1;
    const matches = orders
      .filter(
        (order) =>
          (!params.has("orderNumber") ||
            order.orderNumber ===
              params.get("orderNumber").trim().toUpperCase()) &&
          (!params.has("completed") ||
            order.completed === (params.get("completed") === "true")) &&
          (!params.has("minPrice") ||
            order.totalPrice >= Number(params.get("minPrice"))) &&
          (!params.has("maxPrice") ||
            order.totalPrice <= Number(params.get("maxPrice"))) &&
          (!params.has("startDate") ||
            new Date(order.createdAt) >= new Date(params.get("startDate"))) &&
          (!params.has("endDate") ||
            new Date(order.createdAt) <= new Date(params.get("endDate"))),
      )
      .sort((a, b) => {
        const compared =
          a[sortBy] < b[sortBy] ? -1 : a[sortBy] > b[sortBy] ? 1 : 0;
        return compared * direction || a._id.localeCompare(b._id);
      });
    return send(200, {
      data: matches.slice((page - 1) * limit, page * limit),
      pagination: {
        total: matches.length,
        page,
        limit,
        totalPages: Math.ceil(matches.length / limit),
      },
    });
  }
  if (url.pathname === "/menu" && req.method === "GET") return send(200, menu);
  const collection = url.pathname.startsWith("/menu") ? menu : orders;
  if (url.pathname.startsWith("/menu") && currentUser?.role !== "admin")
    return send(403, { message: "Forbidden" });
  if (req.method === "POST") {
    const now = new Date().toISOString();
    let saved = body;
    if (url.pathname === "/menu") {
      if (
        typeof body.description !== "string" ||
        !body.description.trim() ||
        Object.keys(body).some(
          (key) => !["title", "price", "description"].includes(key),
        )
      )
        return send(400, {
          message: "A title, price, and description are required.",
        });
    } else {
      if (
        !Array.isArray(body.orderItems) ||
        !body.orderItems.length ||
        Object.keys(body).some((key) => key !== "orderItems")
      )
        return send(400, { message: "Invalid order input." });
      const snapshots = [];
      for (const requested of body.orderItems) {
        if (
          Object.keys(requested).some(
            (key) => !["menuItemId", "quantity"].includes(key),
          ) ||
          !Number.isInteger(requested.quantity) ||
          requested.quantity < 1
        )
          return send(400, { message: "Use menuItemId and quantity." });
        const source = menu.find((item) => item._id === requested.menuItemId);
        if (!source) return send(400, { message: "Menu item not found." });
        snapshots.push({
          menuItemId: source._id,
          title: source.title,
          unitPrice: source.price,
          quantity: requested.quantity,
        });
      }
      saved = {
        orderNumber: randomBytes(6).toString("hex").toUpperCase(),
        orderItems: snapshots,
        totalPrice: snapshots.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0,
        ),
        completed: false,
      };
    }
    const item = { _id: id(), ...saved, createdAt: now, updatedAt: now };
    collection.push(item);
    return send(201, item);
  }
  const index = collection.findIndex(
    (item) => item._id === url.pathname.split("/")[2],
  );
  if (index < 0) return send(404, { message: "Not found" });
  if (req.method === "PATCH") {
    const old = { ...collection[index] };
    collection[index] = {
      ...old,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    return send(200, old);
  }
  if (req.method === "DELETE") return send(200, collection.splice(index, 1)[0]);
  send(404, { message: "Not found" });
}).listen(4311, "127.0.0.1");
