import { expect, test } from "@playwright/test";

test("the dock grows under the pointer, labels its icons, and its links work", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop dock");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/learn");
  await page.waitForLoadState("networkidle");
  const dock = page.locator("nav.landing-dock");
  const tools = dock.getByRole("link", { name: "Tools" });
  const before = (await tools.boundingBox())?.width ?? 0;
  await tools.hover();
  await expect.poll(async () => (await tools.boundingBox())?.width ?? 0).toBeGreaterThan(before + 8);
  await tools.click();
  await expect(page).toHaveURL(/\/tools$/);
  // Next keeps the previous page mounted but hidden; only one dock is ever visible.
  await expect(page.locator("nav.landing-dock").filter({ visible: true })).toHaveCount(1);
});

test("global search finds pages, the user's own checks and safety guides", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/register");
  await page.getByLabel("Email address").fill(`gs-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`);
  await page.getByLabel("Create a password").fill("blue-river-mango-42");
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });

  await page.goto("/check/link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });

  await page.goto("/dashboard");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search pages and tools…" });
  await box.fill("example-alerts");
  await expect(page.getByRole("option", { name: /example-alerts\.top/ })).toBeVisible({ timeout: 20_000 });
  await box.fill("upi");
  const guide = page.getByRole("option", { name: /UPI safety/ });
  await expect(guide).toBeVisible({ timeout: 20_000 });
  await box.press("ArrowDown");
  await guide.click();
  await expect(page).toHaveURL(/\/guides\/upi$/);
});
