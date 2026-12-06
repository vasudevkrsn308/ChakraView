import { expect, test } from "@playwright/test";

const LANGS = ["", "hi", "mr", "bn", "ta", "te", "gu"];
const NAV = ["/check", "/tools", "/learn", "/guides", "/alerts", "/help"];

test("every language has the same sidebar at laptop width, and no nav/footer duplicates", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop bar");
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const l of LANGS) {
    await page.goto(`/${l}?nointro`);
    const nav = page.locator("aside.site-sidebar nav");
    await expect(nav).toBeVisible();
    await page.waitForLoadState("networkidle");
    const dash = nav.getByRole("button");
    if ((await dash.getAttribute("aria-expanded")) === "false") await dash.click();
    await expect(dash).toHaveAttribute("aria-expanded", "true");
    const hrefs = await nav.getByRole("link").evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname.replace(/^\/(hi|mr|bn|ta|te|gu)(?=\/|$)/, "") || "/"));
    expect(hrefs, l || "en").toEqual(["/", ...NAV]);
    const clipped = await nav.locator("a").evaluateAll((as) => as.filter((a) => a.scrollWidth > a.clientWidth).length);
    expect(clipped, `${l || "en"} sidebar labels clipped`).toBe(0);
    const header = await page.locator("header > div").evaluate((d) => d.scrollWidth - d.clientWidth);
    expect(header, `${l || "en"} header overflows`).toBeLessThanOrEqual(0);
    const footer = page.getByRole("contentinfo");
    await expect(footer.locator('a[href$="/alerts"]')).toHaveCount(0);
    await expect(footer.locator('a[href$="/guides"]')).toHaveCount(0);
    await expect(footer.locator('a[href$="/about"]')).toHaveCount(1);
  }
});

test("the logo keeps its original oxblood colour in both themes", async ({ page }) => {
  for (const theme of ["light", "dark"]) {
    await page.goto("/?nointro");
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const fill = await page.locator("header svg").first().evaluate((s) => getComputedStyle(s).fill);
    expect(fill, theme).toBe("rgb(122, 30, 30)");
  }
});
