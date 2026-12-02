import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5174",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node tests/mock-api.mjs",
      port: 4311,
      reuseExistingServer: false,
    },
    {
      command: process.env.SERVIO_TEST_PRODUCTION
        ? "yarn start"
        : "yarn dev --host 127.0.0.1 --port 5174 --bypass-lock",
      port: 5174,
      env: {
        API_TARGET: "http://127.0.0.1:4311",
        WEB_PORT: "5174",
        WEB_HOST: "127.0.0.1",
      },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
