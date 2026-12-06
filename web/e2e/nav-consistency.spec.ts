import { expect, test } from "@playwright/test";

const LANGS = ["", "hi", "mr", "bn", "ta", "te", "gu"];
const NAV = ["/", "/dashboard", "/check", "/tools", "/learn", "/guides", "/alerts", "/help", "/dashboard/history", "/dashboard/stats", "/profile", "/settings"];

test("every language has the same dock on public pages, no sidebar, and no nav/footer duplicates", async ({ page, isMobile }) => {
  test.skip(isMobile, "the dock is for wider screens; phones use the menu");
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const l of LANGS) {
    for (const path of ["", "/learn"]) {
      await page.goto(l ? `/${l}${path}?nointro` : `${path || "/"}?nointro`);
      await expect(page.locator("aside.site-sidebar")).toHaveCount(0);
      const dock = page.locator("nav.landing-dock");
      await expect(dock).toBeVisible();
      const hrefs = await dock.getByRole("link").evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname.replace(/^\/(hi|mr|bn|ta|te|gu)(?=\/|$)/, "") || "/"));
      expect(hrefs, `${l || "en"}${path}`).toEqual(NAV);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${l || "en"}${path} overflows`).toBeLessThanOrEqual(0);
    }
    const footer = page.getByRole("contentinfo");
    await expect(footer.locator('a[href$="/alerts"]')).toHaveCount(0);
    await expect(footer.locator('a[href$="/guides"]')).toHaveCount(0);
    await expect(footer.locator('a[href$="/about"]')).toHaveCount(1);
  }
});

test("the logo keeps its original oxblood colour in both themes", async ({ page }) => {
  for (const theme of ["light", "dark"]) {
    await page.goto("/learn");
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const fill = await page.locator("header svg").first().evaluate((s) => getComputedStyle(s).fill);
    expect(fill, theme).toBe("rgb(122, 30, 30)");
  }
});
