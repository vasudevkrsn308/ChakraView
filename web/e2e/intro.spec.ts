import { expect, test } from "@playwright/test";

const SEEN_KEY = "cv.intro.seen";

test.describe("logo intro (DESIGN.md §3)", () => {
  test("plays the real video, hands focus to the page, not again during the same visit", async ({ page }) => {
    await page.goto("/");
    const overlay = page.getByTestId("intro-overlay");
    await expect(overlay).toBeVisible();
    await expect(page.locator("#page")).toHaveAttribute("inert", "");

    // The supplied video is actually playing (not the fallback).
    await expect
      .poll(() => page.getByTestId("intro-video").evaluate((v: HTMLVideoElement) => v.currentTime), {
        timeout: 5_000,
      })
      .toBeGreaterThan(0.5);

    // 10 s video + hold + transition.
    await expect(overlay).toBeHidden({ timeout: 15_000 });
    await expect(page.locator("#page")).not.toHaveAttribute("inert", "");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    expect(await page.evaluate((k) => sessionStorage.getItem(k), SEEN_KEY)).toBe("1");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(overlay).toBeHidden();

    // A new visit (new tab) plays it again (owner decision 2026-12-05).
    const next = await page.context().newPage();
    await next.goto("/");
    await expect(next.getByTestId("intro-overlay")).toBeVisible();
  });

  test("Skip intro is focused first and dismisses immediately", async ({ page }) => {
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Skip intro" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await skip.click();
    await expect(page.getByTestId("intro-overlay")).toBeHidden({ timeout: 1_000 });
    expect(await page.evaluate((k) => sessionStorage.getItem(k), SEEN_KEY)).toBe("1");
  });

  test("Escape dismisses the intro", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("intro-overlay")).toBeVisible();
    // Interactive once hydrated: the intro focuses its Skip button at that moment.
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("intro-overlay")).toBeHidden({ timeout: 1_000 });
  });

  test("reduced motion skips the intro entirely", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("intro-overlay")).toBeHidden();
  });

  test("?nointro skips the intro", async ({ page }) => {
    await page.goto("/?nointro");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("intro-overlay")).toBeHidden();
  });

  test("falls back to the static mark when the video fails to load", async ({ page }) => {
    await page.route(/\/brand\/intro[^/]*\.(mp4|webm)$/, (route) => route.abort());
    await page.goto("/");
    // The static mark replaces the video (it shows briefly, then the page takes over).
    await expect(page.getByTestId("intro-fallback")).toBeAttached();
    await expect(page.getByTestId("intro-video")).toHaveCount(0);
    await expect(page.getByTestId("intro-overlay")).toBeHidden({ timeout: 5_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("small screens get the light 720p video, wide screens the original", async ({ page }) => {
    await page.goto("/");
    const src = await page.getByTestId("intro-video").evaluate(async (v: HTMLVideoElement) => {
      for (let i = 0; i < 50 && !v.currentSrc; i++) await new Promise((r) => setTimeout(r, 100));
      return v.currentSrc;
    });
    const wide = (page.viewportSize()?.width ?? 0) >= 1280;
    expect(src).toMatch(wide ? /\/brand\/intro\.mp4$/ : /\/brand\/intro-720\.(webm|mp4)$/);
  });

  test("page content is server-rendered behind the intro", async ({ request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("Your digital world.");
    expect(html).toContain("What would you like to check?");
  });
});
