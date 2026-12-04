import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
async function login(page: Page, role = "admin") {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(`${role}@servio.test`);
  await page
    .getByLabel("Password", { exact: false })
    .first()
    .fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(
    role === "admin" ? /\/app\/dashboard$/ : /\/app\/orders$/,
  );
}
test.beforeEach(async ({ request }) => {
  await request.post("http://127.0.0.1:4311/__reset");
});

test("admin can validate, create, search, and filter users without losing their session", async ({
  page,
}) => {
  await login(page);
  await page
    .getByRole("link", { name: "User management", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "User management" }),
  ).toBeVisible();
  const rows = page
    .getByRole("table", { name: "Users", exact: true })
    .locator("tbody tr");
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: "admin@servio.test" })).toContainText(
    "You",
  );
  await page.getByRole("button", { name: "Add user", exact: true }).click();
  const form = page.getByRole("dialog");
  await form.getByRole("button", { name: "Create user", exact: true }).click();
  await expect(form.getByText("Enter a first name.")).toBeVisible();
  await expect(form.getByText("Enter a last name.")).toBeVisible();
  await expect(form.getByText("Enter a valid email address.")).toBeVisible();
  await expect(form.getByText("Use at least 8 characters.")).toBeVisible();
  await form.getByLabel("First name").fill(" Sam ");
  await form.getByLabel("Last name").fill(" Green ");
  await form.getByLabel("Email address").fill("SAM@SERVIO.TEST");
  await form
    .getByLabel(/^Password/)
    .first()
    .fill("a-new-password");
  await form.getByRole("button", { name: "Show password" }).click();
  await expect(form.getByLabel(/^Password/).first()).toHaveAttribute(
    "type",
    "text",
  );
  const created = page.waitForRequest(
    (request) =>
      request.method() === "POST" && request.url().endsWith("/auth/register"),
  );
  await form.getByRole("button", { name: "Create user", exact: true }).click();
  expect((await created).postDataJSON()).toEqual({
    firstName: "Sam",
    lastName: "Green",
    email: "sam@servio.test",
    password: "a-new-password",
    role: "staff",
  });
  await expect(form).toHaveCount(0);
  await expect(page.getByRole("alert")).toContainText(
    "User added successfully.",
  );
  await expect(rows).toHaveCount(3);
  await expect(rows.filter({ hasText: "sam@servio.test" })).toContainText(
    "Sam Green",
  );
  await expect(rows.filter({ hasText: "sam@servio.test" })).toContainText(
    "Staff",
  );
  await page.getByRole("textbox", { name: "Search users" }).fill("sam green");
  await expect(rows).toHaveCount(1);
  await page
    .getByRole("textbox", { name: "Search users" })
    .fill("nothing-matches");
  await expect(page.getByText("No users found", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(rows).toHaveCount(3);
  await page.getByRole("combobox", { name: "Filter users by role" }).click();
  await page.getByRole("option", { name: "Admin", exact: true }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole("combobox", { name: "Filter users by role" }).click();
  await page.getByRole("option", { name: "All roles" }).click();
  await page.reload();
  await expect(rows).toHaveCount(3);
  await page.screenshot({
    path: "test-results/user-management.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/user-management-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Add user", exact: true }).click();
  await form.getByLabel("First name").fill("Alex");
  await form.getByLabel("Last name").fill("Stone");
  await form.getByLabel("Email address").fill("sam@servio.test");
  await form
    .getByLabel(/^Password/)
    .first()
    .fill("a-new-password");
  await form.getByRole("button", { name: "Create user", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText(
    "A user with this email address already exists.",
  );
  await expect(form.getByLabel("First name")).toHaveValue("Alex");
  await form.getByLabel("Email address").fill("alex@servio.test");
  await form.getByRole("combobox", { name: "Role" }).click();
  await page.getByRole("option", { name: "Admin", exact: true }).click();
  await form.getByRole("button", { name: "Create user", exact: true }).click();
  await expect(form).toHaveCount(0);
  await expect(rows.filter({ hasText: "alex@servio.test" })).toContainText(
    "Admin",
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.getByLabel("Email address").fill("sam@servio.test");
  await page
    .getByLabel(/^Password/)
    .first()
    .fill("a-new-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/orders$/);
});

test("user list failures can be retried and an empty list can add a user", async ({
  page,
}) => {
  await login(page);
  await page.route("http://127.0.0.1:4311/users", (route) =>
    route.fulfill({
      status: 503,
      headers: {
        "Access-Control-Allow-Origin": "http://127.0.0.1:5174",
        "Access-Control-Allow-Credentials": "true",
      },
      json: { message: "User list temporarily unavailable." },
    }),
  );
  await page.goto("/app/user-management");
  await expect(page.getByRole("alert")).toContainText(
    "User list temporarily unavailable.",
  );
  await page.unroute("http://127.0.0.1:4311/users");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(
    page.getByRole("table", { name: "Users", exact: true }).locator("tbody tr"),
  ).toHaveCount(2);
  await page.route("http://127.0.0.1:4311/users", (route) =>
    route.fulfill({
      headers: {
        "Access-Control-Allow-Origin": "http://127.0.0.1:5174",
        "Access-Control-Allow-Credentials": "true",
      },
      json: [],
    }),
  );
  await page.reload();
  await expect(page.getByText("Bring your team together")).toBeVisible();
  await page
    .getByRole("button", { name: "Add user", exact: true })
    .last()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("staff cannot open user management or call user-management endpoints", async ({
  page,
}) => {
  await login(page, "staff");
  await expect(
    page.getByRole("link", { name: "User management", exact: true }),
  ).toHaveCount(0);
  await page.goto("/app/user-management");
  await expect(page).toHaveURL(/\/app\/orders$/);
  expect((await page.request.get("http://127.0.0.1:4311/users")).status()).toBe(
    403,
  );
  expect(
    (
      await page.request.post("http://127.0.0.1:4311/auth/register", {
        data: {},
      })
    ).status(),
  ).toBe(403);
});
test("public menu supports search, price sorting, mobile layout, and unavailable API", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Explore the menu" })).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
  await expect(
    page.getByRole("heading", { name: "Garden salad" }),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "Search the menu" }).fill("chicken");
  await expect(page.getByRole("heading", { name: "Garden salad" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("heading", { name: "Grilled chicken" }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search the menu" })
    .fill("nothing-matches");
  await expect(
    page.getByText("Nothing on the menu by that name"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.getByRole("combobox", { name: "Sort dishes" }).click();
  await page.getByRole("option", { name: "Price: high to low" }).click();
  await expect(page.locator(".public-dish").first()).toContainText(
    "Grilled chicken",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("heading", { name: "Grilled chicken" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/public-mobile.png",
    fullPage: true,
  });
  await page.route("http://127.0.0.1:4311/menu", (route) =>
    route.fulfill({
      status: 502,
      headers: {
        "Access-Control-Allow-Origin": "http://127.0.0.1:5174",
        "Access-Control-Allow-Credentials": "true",
      },
      json: { message: "The restaurant API is unavailable." },
    }),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText(
    "The restaurant API is unavailable.",
  );
});
test("admin sees real dashboard totals and can manage menu shared with public page", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await login(page);
  await expect(
    page.getByRole("button", { name: "New order", exact: true }),
  ).toHaveCSS("background-color", "rgb(25, 115, 84)");
  await expect(
    page.getByRole("button", { name: "New order", exact: true }),
  ).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(
    page.getByRole("heading", { name: "Your restaurant, at a glance." }),
  ).toBeVisible();
  await expect(page.locator(".stat-card").first()).toContainText("$18.00");
  await expect(page.locator(".donut-center")).toContainText("2");
  await expect(page.getByLabel("Order completion overview")).toContainText(
    "1 open orders",
  );
  await page.screenshot({
    path: "test-results/admin-dashboard.png",
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Menu management", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Add menu item", exact: true })
    .click();
  await page.getByRole("button", { name: "Add item", exact: true }).click();
  await expect(page.getByText("Enter an item name.")).toBeVisible();
  await page.getByLabel("Item name").fill("Seasonal soup");
  await page
    .getByLabel("Description", { exact: false })
    .fill("Fresh seasonal vegetables in a rich broth");
  await page.getByLabel("Price", { exact: false }).fill("14.5");
  await page.getByRole("button", { name: "Add item", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Seasonal soup" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Edit Seasonal soup", exact: true })
    .click();
  await page.getByLabel("Price", { exact: false }).fill("16");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(
    page.locator(".menu-item-card").filter({ hasText: "Seasonal soup" }),
  ).toContainText("$16.00");
  await page.goto("/");
  await expect(
    page.locator(".public-dish").filter({ hasText: "Seasonal soup" }),
  ).toContainText("$16.00");
  await page.goto("/app/menu");
  await page
    .getByRole("button", { name: "Delete Seasonal soup", exact: true })
    .click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Seasonal soup" }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("staff can create and complete orders, preserve historical prices, export, and cannot access admin pages", async ({
  page,
}) => {
  await login(page, "staff");
  await expect(
    page.getByRole("link", { name: "Menu management", exact: true }),
  ).toHaveCount(0);
  await page.goto("/app/dashboard");
  await expect(page).toHaveURL(/\/app\/orders$/);
  await page.goto("/app/menu");
  await expect(page).toHaveURL(/\/app\/orders$/);
  await page
    .getByRole("button", { name: /Edit order #/ })
    .first()
    .click();
  await expect(page.getByText("2 × $9.00 each", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Add a menu item" }),
  ).toHaveCount(0);
  await page.getByLabel("Completed", { exact: true }).check();
  const updateRequest = page.waitForRequest(
    (request) =>
      request.method() === "PATCH" && /\/orders\//.test(request.url()),
  );
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  expect((await updateRequest).postDataJSON()).toEqual({ completed: true });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("tbody tr").first()).toContainText("$18.00");
  await expect(page.locator("tbody tr").first()).toContainText("Completed");
  await page.getByRole("button", { name: "New order", exact: true }).click();
  await page.getByRole("button", { name: "Create order", exact: true }).click();
  await expect(
    page.getByText("Add at least one menu item to the order."),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Add a menu item" }).fill("Grilled");
  await page.getByRole("option", { name: /Grilled chicken/ }).click();
  await page
    .getByRole("button", { name: "Increase Grilled chicken quantity" })
    .click();
  const createRequest = page.waitForRequest(
    (request) =>
      request.method() === "POST" && request.url().endsWith("/orders"),
  );
  await page.getByRole("button", { name: "Create order", exact: true }).click();
  const payload = (await createRequest).postDataJSON();
  expect(payload.orderItems).toHaveLength(1);
  expect(payload.orderItems[0]).toEqual({
    menuItemId: expect.stringMatching(/^[a-f0-9]{24}$/),
    quantity: 2,
  });
  expect(Object.keys(payload)).toEqual(["orderItems"]);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("tbody tr")).toHaveCount(2);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/servio-orders-.*\.csv/);
  const csv = await readFile((await download.path())!, "utf8");
  expect(csv).toContain('"Item count","Status"');
  expect(csv).toContain('"2","Open","48"');
  await page.getByRole("combobox", { name: "Filter order status" }).click();
  await page.getByRole("option", { name: "Completed", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody tr")).toContainText("$18.00");
  await page.getByRole("combobox", { name: "Filter order status" }).click();
  await page.getByRole("option", { name: "All statuses", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Workspace navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page
    .getByRole("button", { name: /Delete order #/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
});
test("orders use server filters and pagination, including empty results and a deleted last page", async ({
  page,
}) => {
  await login(page, "staff");
  const [dish] = await (
    await page.request.get("http://127.0.0.1:4311/menu")
  ).json();
  for (let quantity = 1; quantity <= 10; quantity++) {
    await page.request.post("http://127.0.0.1:4311/orders", {
      data: { orderItems: [{ menuItemId: dish._id, quantity }] },
    });
  }
  await page.reload();
  const rows = page.locator("tbody tr");
  const search = page.getByRole("textbox", { name: "Search orders" });
  const waitForQuery = (matches: (params: URLSearchParams) => boolean) =>
    page.waitForRequest((request) => {
      const url = new URL(request.url());
      return (
        request.method() === "GET" &&
        url.pathname === "/orders" &&
        matches(url.searchParams)
      );
    });
  await expect(rows).toHaveCount(10);
  await expect(page.getByText("1–10 of 11")).toBeVisible();
  const next = waitForQuery(
    (params) => params.get("page") === "2" && params.get("limit") === "10",
  );
  await page.getByRole("button", { name: "Go to next page" }).click();
  await next;
  await expect(rows).toHaveCount(1);
  await page.getByRole("button", { name: /Delete order #/ }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(rows).toHaveCount(10);
  await expect(page.getByText("1–10 of 10")).toBeVisible();

  const completed = waitForQuery(
    (params) =>
      params.get("completed") === "true" && params.get("page") === "1",
  );
  await page.getByRole("combobox", { name: "Filter order status" }).click();
  await page.getByRole("option", { name: "Completed", exact: true }).click();
  await completed;
  await expect(
    page.getByText("No matching orders", { exact: true }),
  ).toBeVisible();
  const open = waitForQuery((params) => params.get("completed") === "false");
  await page.getByRole("combobox", { name: "Filter order status" }).click();
  await page.getByRole("option", { name: "Open", exact: true }).click();
  await open;
  await expect(rows).toHaveCount(10);

  const [order] = (
    await (
      await page.request.get("http://127.0.0.1:4311/orders?limit=1")
    ).json()
  ).data;
  const exact = waitForQuery(
    (params) => params.get("orderNumber") === order.orderNumber,
  );
  await search.fill(`#${order.orderNumber.toLowerCase()}`);
  await exact;
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText(`#${order.orderNumber}`);
  await search.fill("no-such-order");
  await expect(
    page.getByText("No matching orders", { exact: true }),
  ).toBeVisible();
  await search.fill("");
  await expect(rows).toHaveCount(10);

  const highest = waitForQuery(
    (params) =>
      params.get("sortBy") === "totalPrice" &&
      params.get("sortOrder") === "desc",
  );
  await page.getByRole("combobox", { name: "Sort orders" }).click();
  await page.getByRole("option", { name: "Highest value" }).click();
  await highest;
  await expect(rows.first()).toContainText("$120.00");
  const oldest = waitForQuery(
    (params) =>
      params.get("sortBy") === "createdAt" && params.get("sortOrder") === "asc",
  );
  await page.getByRole("combobox", { name: "Sort orders" }).click();
  await page.getByRole("option", { name: "Oldest first" }).click();
  await oldest;
  const dated = waitForQuery((params) => Boolean(params.get("startDate")));
  await page.getByRole("combobox", { name: "Filter orders by date" }).click();
  await page.getByRole("option", { name: "Last 7 days" }).click();
  const start = new URL((await dated).url()).searchParams.get("startDate")!;
  expect(Number.isNaN(Date.parse(start))).toBe(false);
  await expect(rows).toHaveCount(10);
  const allTime = waitForQuery((params) => !params.has("startDate"));
  await page.getByRole("combobox", { name: "Filter orders by date" }).click();
  await page.getByRole("option", { name: "All time", exact: true }).click();
  // Returning to a fresh cached query needs no request until an explicit refresh.
  await page.getByRole("button", { name: "Refresh orders" }).click();
  await allTime;
});

test("dashboard totals and order exports include more than one server page", async ({
  page,
}) => {
  await login(page);
  await expect(page.locator(".stat-card").first()).toContainText("$18.00");
  const [dish] = await (
    await page.request.get("http://127.0.0.1:4311/menu")
  ).json();
  await Promise.all(
    Array.from({ length: 100 }, () =>
      page.request.post("http://127.0.0.1:4311/orders", {
        data: { orderItems: [{ menuItemId: dish._id, quantity: 1 }] },
      }),
    ),
  );
  await page.reload();
  await expect(page.locator(".stat-card").first()).toContainText("$1,218.00");
  await page.getByRole("link", { name: "Orders", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(10);
  await expect(page.getByText("1–10 of 101")).toBeVisible();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const csv = await readFile((await (await downloading).path())!, "utf8");
  expect(csv.trim().split("\r\n")).toHaveLength(102);
  expect(csv).toContain('"Order number"');
});

test("validation, persistent session, and logout keep protected data private", async ({
  page,
  context,
}) => {
  await page.goto("/app/orders");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByLabel("Email address").fill("staff@servio.test");
  await page.getByLabel("Password", { exact: false }).first().fill("wrong");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Email or password is incorrect.",
  );
  await page
    .getByLabel("Password", { exact: false })
    .first()
    .fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/orders$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Orders", exact: true }),
  ).toBeVisible();
  const cookies = await context.cookies();
  expect(
    cookies.find((cookie) => cookie.name === "access_token")?.httpOnly,
  ).toBe(true);
  expect(cookies.find((cookie) => cookie.name === "refresh_token")?.path).toBe(
    "/auth",
  );
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "access_token"),
  ).toBeUndefined();
  await page.goto("/app/orders");
  await expect(page).toHaveURL(/\/login$/);
});
test("profile requests go directly to NestJS and expired cookies return to sign-in", async ({
  page,
  context,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (["xhr", "fetch"].includes(request.resourceType()))
      requests.push(request.url());
  });
  await login(page, "staff");
  expect(requests.some((url) => url === "http://127.0.0.1:4311/auth/me")).toBe(
    true,
  );
  expect(
    requests.some((url) => url === "http://127.0.0.1:4311/auth/login"),
  ).toBe(true);
  expect(
    requests.every((url) => new URL(url).origin === "http://127.0.0.1:4311"),
  ).toBe(true);
  expect(
    requests.some(
      (url) =>
        new URL(url).pathname.startsWith("/api") ||
        new URL(url).pathname === "/session",
    ),
  ).toBe(false);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "access_token")
      ?.httpOnly,
  ).toBe(true);
  await context.clearCookies();
  await page.reload();
  await expect(page).toHaveURL(/\/login$/);
});

test("a profile server error is shown with retry rather than treated as signed out", async ({
  page,
}) => {
  await page.route("http://127.0.0.1:4311/auth/me", (route) =>
    route.fulfill({
      status: 500,
      headers: {
        "Access-Control-Allow-Origin": "http://127.0.0.1:5174",
        "Access-Control-Allow-Credentials": "true",
      },
      json: { message: "Profile temporarily unavailable." },
    }),
  );
  await page.goto("/app/orders");
  await expect(page.getByRole("alert")).toContainText(
    "Profile temporarily unavailable.",
  );
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await expect(page).toHaveURL(/\/app\/orders$/);
});
