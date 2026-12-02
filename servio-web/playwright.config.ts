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
        ? "yarn build --outDir .test-dist && yarn preview --host 127.0.0.1 --port 5174 --outDir .test-dist --bypass-lock"
        : "yarn dev --host 127.0.0.1 --port 5174 --bypass-lock",
      port: 5174,
      env: {
        VITE_API_BASE_URL: "http://127.0.0.1:4311",
      },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
