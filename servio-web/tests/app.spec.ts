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
  await page.route("**/api/menu", (route) =>
    route.fulfill({
      status: 502,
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
      request.method() === "PATCH" && /\/api\/orders\//.test(request.url()),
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
      request.method() === "POST" && request.url().endsWith("/api/orders"),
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
    "/api/auth",
  );
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "access_token"),
  ).toBeUndefined();
  await page.goto("/app/orders");
  await expect(page).toHaveURL(/\/login$/);
});
test("frontend adapter rejects anonymous writes and fabricated admin sessions", async ({
  request,
}) => {
  const anonymous = await request.post("/api/orders", {
    data: { orderItems: [{ title: "Test", price: 1 }] },
  });
  expect(anonymous.status()).toBe(401);
  const payload = Buffer.from(
    JSON.stringify({
      sub: "fake",
      email: "fake@servio.test",
      type: "access",
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + 500,
    }),
  ).toString("base64url");
  const forged = await request.get("/api/session", {
    headers: { cookie: `access_token=header.${payload}.fake-signature` },
  });
  expect(await forged.json()).toEqual({ user: null });
  const crossOrigin = await request.post("/api/auth/login", {
    headers: { origin: "https://other.example" },
    data: { email: "admin@servio.test", password: "test-password" },
  });
  expect(crossOrigin.status()).toBe(403);
});
