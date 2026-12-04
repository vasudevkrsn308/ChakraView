import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Windows-safe absolute path to the API's signed-Python venv interpreter (see MEMORY.md).
const apiPython = path.join(__dirname, "..", "api", ".venv", "Scripts", "python.exe");

/**
 * E2E tests. Uses installed Microsoft Edge so H.264 video (the intro) can really play;
 * Playwright's bundled Chromium has no proprietary codecs.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: true,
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
      command: "npm run dev",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      // API on the signed Python venv (see MEMORY.md: Smart App Control).
      command: `"${apiPython}" -m uvicorn app.main:app --port 8000`,
      cwd: "../api",
      url: "http://localhost:8000/api/v1/health/live",
      reuseExistingServer: true,
      timeout: 60_000,
      // Tests never touch the real Upstash counters.
      env: { RATE_LIMIT_BACKEND: "memory", APP_ENV: "development" },
    },
  ],
});
