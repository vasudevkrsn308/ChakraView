import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("workspace dock, search and profile button work on desktop, no sign-in needed", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop layout");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/dashboard$/);
  const dock = page.getByRole("navigation", { name: "App navigation" }).filter({ visible: true });
  await expect(dock.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(dock.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");

  // Ctrl+K search jumps to a destination.
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox", { name: "Search pages and tools…" }).fill("sett");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("navigation", { name: "App navigation" }).filter({ visible: true }).getByRole("link", { name: "Settings" })).toHaveAttribute("aria-current", "page");

  // The avatar button opens the profile.
  await page.getByRole("link", { name: "Profile" }).first().click();
  await expect(page).toHaveURL(/\/profile$/);
});

test("phone layout uses a navigation drawer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "App navigation" });
  await drawer.getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(drawer).toBeHidden();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
