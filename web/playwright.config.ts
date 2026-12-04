import { defineConfig, devices } from "@playwright/test";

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
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
