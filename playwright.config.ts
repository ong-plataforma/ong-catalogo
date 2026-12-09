import { defineConfig, devices } from "@playwright/test";

const useRealApi = process.env.E2E_REAL_API === "1";
const apiUrl = useRealApi ? "http://localhost:8000" : "http://127.0.0.1:8010";

const webServer: NonNullable<Parameters<typeof defineConfig>[0]["webServer"]> = useRealApi
  ? [
      {
        command: "yarn start",
        url: "http://localhost:3001",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: {
          NEXT_PUBLIC_API_URL: apiUrl,
          API_INTERNAL_URL: apiUrl,
        },
      },
    ]
  : [
      {
        command: "node e2e/mock-api-server.mjs",
        url: "http://127.0.0.1:8010/health",
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
      {
        command: process.env.CI ? "yarn start" : "yarn dev",
        url: "http://localhost:3001",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: {
          NEXT_PUBLIC_API_URL: apiUrl,
          API_INTERNAL_URL: apiUrl,
        },
      },
    ];

export default defineConfig({
  testDir: "./e2e",
  testIgnore: useRealApi ? [] : ["**/real-api.spec.ts"],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3001",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: "mobile-390",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer,
});
