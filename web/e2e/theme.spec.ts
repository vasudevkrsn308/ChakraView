import { expect, test } from "@playwright/test";

test("theme choice persists across reloads and is applied before paint", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/?nointro");
  const html = page.locator("html");
  await expect(html).not.toHaveAttribute("data-theme", /.+/);

  // Phones keep the toggle next to the menu button, desktops in the header row: use whichever shows.
  await page.getByRole("button", { name: "Switch to dark theme" }).filter({ visible: true }).first().click();
  await expect(html).toHaveAttribute("data-theme", "dark");

  // The prepaint script must set the theme in the server HTML response, before React runs.
  await page.route("**/_next/static/**", (r) => r.abort()); // no client JS at all
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
});

test("System follows the device; Light and Dark override it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/?nointro");
  const menu = page.getByRole("button", { name: "Open menu" });
  if (!(await menu.isVisible())) await page.setViewportSize({ width: 800, height: 900 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const group = page.getByRole("radiogroup", { name: "Theme" });
  await expect(group.getByRole("radio", { name: "System" })).toHaveAttribute("aria-checked", "true");
  await group.getByRole("radio", { name: "Light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await group.getByRole("radio", { name: "System" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
});
