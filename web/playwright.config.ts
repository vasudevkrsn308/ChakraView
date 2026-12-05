import fs from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Windows-safe absolute path to the API's signed-Python venv interpreter (see MEMORY.md).
const apiPython = path.join(__dirname, "..", "api", ".venv", "Scripts", "python.exe");

// The test API uses the Neon `test` branch, never dev or production (see MEMORY.md).
function rootEnv(key: string): string | undefined {
  try {
    const line = fs
      .readFileSync(path.join(__dirname, "..", ".env"), "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith(`${key}=`));
    return line?.slice(key.length + 1).trim();
  } catch {
    return undefined;
  }
}
const testDb = process.env.TEST_DATABASE_URL ?? rootEnv("TEST_DATABASE_URL");
const testDbDirect = process.env.TEST_DATABASE_URL_UNPOOLED ?? rootEnv("TEST_DATABASE_URL_UNPOOLED");

/**
 * E2E tests. Uses installed Microsoft Edge so H.264 video (the intro) can really play;
 * Playwright's bundled Chromium has no proprietary codecs.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: true,
  // The dev server compiles each route on first hit; under ~160 parallel tests that can blow a
  // timeout. One retry absorbs it, and Playwright still reports such tests as "flaky".
  retries: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
    {
      name: "mobile-edge",
      use: { ...devices["Pixel 7"], channel: "msedge" },
    },
  ],
  webServer: [
    {
      // Tests run against a production build by default: it is what visitors get, and the dev
      // server stalls under many parallel first-time compiles (seen after adding languages).
      // E2E_DEV=1 tests the dev server instead (faster to start while iterating).
      command: process.env.E2E_DEV ? "npm run dev" : "npm run build && npm run start",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 600_000,
    },
    {
      // API on the signed Python venv (see MEMORY.md: Smart App Control).
      command: `"${apiPython}" -m uvicorn app.main:app --port 8000`,
      cwd: "../api",
      url: "http://localhost:8000/api/v1/health/live",
      reuseExistingServer: true,
      timeout: 60_000,
      // Tests never touch the real Upstash counters.
      env: {
        RATE_LIMIT_BACKEND: "memory",
        RATE_LIMIT_MULTIPLIER: "50", // many sign-ups from one machine during a run
        MAIL_PROVIDER: "outbox", // emails land in api/.outbox for tests to read
        // No live threat-intel calls in E2E (deterministic; adapters have mocked API tests).
        SAFE_BROWSING_API_KEY: "",
        URLHAUS_AUTH_KEY: "",
        APP_BASE_URL: "http://localhost:3000",
        APP_ENV: "development",
        ...(testDb ? { DATABASE_URL: testDb, DATABASE_URL_UNPOOLED: testDbDirect ?? testDb } : {}),
      },
    },
  ],
});
