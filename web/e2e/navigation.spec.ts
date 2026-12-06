import { expect, test } from "@playwright/test";

test("public sidebar collapses to icons with tooltips, and remembers it across pages", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop sidebar");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/learn");
  await page.waitForLoadState("networkidle");
  const side = page.locator("aside.site-sidebar");
  await side.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(side).toHaveAttribute("data-collapsed", "true");
  // Content uses the freed width (no squeeze).
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).paddingLeft)).toBe("72px");
  await side.getByRole("link", { name: "Safety guides" }).hover();
  await expect(page.getByRole("tooltip", { name: "Safety guides" })).toBeVisible();
  await page.goto("/help");
  await expect(page.locator("aside.site-sidebar")).toHaveAttribute("data-collapsed", "true");
  await page.locator("aside.site-sidebar").getByRole("button", { name: "Expand sidebar" }).click();
  await expect(page.locator("aside.site-sidebar")).toHaveAttribute("data-collapsed", "false");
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
