import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/?nointro",
  "/check",
  "/check?mode=call",
  "/check?mode=qr",
  "/tools",
  "/tools/password",
  "/help",
  "/about",
  "/privacy",
  "/terms",
  "/learn",
  "/learn/spot-a-phishing-message",
  "/learn/practice",
  "/guides",
  "/alerts",
  "/checkup",
  "/guides/upi",
  "/guides/banking",
  "/guides/whatsapp",
  "/guides/shopping",
  "/guides/seniors",
  "/login",
  "/register",
  "/forgot-password",
  "/complaint",
  "/reset-password#token=example-token-for-a11y-check-only",
  "/dev/gallery",
];

for (const scheme of ["light", "dark"] as const) {
  for (const path of PAGES) {
    test(`no WCAG 2.2 AA violations on ${path} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      const res = await page.goto(path);
      // The component gallery is development-only (404 in production builds, by design).
      test.skip(path === "/dev/gallery" && res?.status() === 404, "dev-only page");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const summary = results.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`,
      );
      expect(summary).toEqual([]);
    });
  }
}

test("security headers are set on pages", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).toContain("object-src 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("no horizontal scroll at phone width", async ({ page }) => {
  test.setTimeout(120_000); // visits every page
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
