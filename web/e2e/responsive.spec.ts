import { expect, test } from "@playwright/test";

const PUBLIC = ["/?nointro", "/check", "/checkup", "/alerts", "/learn", "/learn/otp-pin-password", "/guides/upi", "/help", "/complaint",
  "/tools/password", "/about", "/privacy", "/terms", "/login", "/register", "/forgot-password", "/hi?nointro", "/ta/check", "/bn/help"];
const PRIVATE = ["/dashboard", "/dashboard/history", "/settings"];

async function noSideScroll(page: import("@playwright/test").Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, `${path} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0);
}

test.describe("phone width (360 px)", () => {
  test.use({ viewport: { width: 360, height: 760 } });

  test("public pages fit without sideways scrolling", async ({ page }) => {
    test.setTimeout(180_000);
    for (const p of PUBLIC) await noSideScroll(page, p);
  });

  test("workspace pages fit without sideways scrolling", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/register");
    await page.getByLabel("Email address").fill(`resp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`);
    await page.getByLabel("Create a password").fill("blue-river-mango-42");
    await page.getByRole("button", { name: "Create my account" }).click();
    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });
    for (const p of PRIVATE) await noSideScroll(page, p);
  });
});

test("reduced motion: no running CSS animations on the home page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?nointro");
  await page.waitForLoadState("networkidle");
  const running = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getComputedTiming().duration as number) > 50).length,
  );
  expect(running).toBe(0);
});
