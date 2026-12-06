import { expect, test } from "@playwright/test";

const SEEN_KEY = "cv.intro.seen";

test.describe("logo intro (DESIGN.md §3)", () => {
  test("plays the real video, hands focus to the page, and again on every refresh", async ({ page }) => {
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

    expect(await page.getByTestId("intro-video").evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(2);
    // 10 s video at double speed (5 s) + hold + transition: gone within about 6 s.
    await expect(overlay).toBeHidden({ timeout: 7_000 });
    // Then the "Get started" screen (owner, 2026-12-06) holds the page until it is pressed.
    const start = page.getByRole("button", { name: "Get started" });
    await expect(start).toBeFocused();
    await expect(page.locator("#page")).toHaveAttribute("inert", "");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("get-started")).toBeHidden();
    await expect(page.locator("#page")).not.toHaveAttribute("inert", "");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    expect(await page.evaluate((k) => sessionStorage.getItem(k), SEEN_KEY)).toBe("1");

    // Every refresh plays it again (owner, 2026-12-06)...
    await page.reload();
    await expect(overlay).toBeVisible();
    // ...but moving around inside the site never does.
    await expect(overlay).toBeHidden({ timeout: 7_000 });
    await page.getByRole("button", { name: "Get started" }).click();
    await page.goto("/learn?x");
    await page.locator("aside.site-sidebar, header").getByRole("link", { name: /Home|ChakraView home/ }).first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(overlay).toBeHidden();
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", "play");
  });

  test("there is no Skip control and keys don't end it early (owner decision 2026-12-06)", async ({ page }) => {
    await page.goto("/");
    const overlay = page.getByTestId("intro-overlay");
    await expect(overlay).toBeVisible();
    await expect(overlay.getByRole("button")).toHaveCount(0);
    await expect(overlay).toBeFocused(); // the overlay holds focus while it plays
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    await expect(overlay).toBeVisible();
  });

  test("plays on other languages' home pages too", async ({ page }) => {
    await page.goto("/ta");
    await expect(page.getByTestId("intro-overlay")).toBeVisible();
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
    await page.getByRole("button", { name: "Get started" }).click();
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
