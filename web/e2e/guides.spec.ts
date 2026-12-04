import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const GUIDES = ["upi", "banking", "whatsapp", "shopping", "seniors"];

async function turnOnLargerText(page: Page) {
  const wide = (page.viewportSize()?.width ?? 0) >= 1024;
  if (!wide) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: wide ? "Larger text" : "Turn on larger text", exact: true }).first().click();
  if (!wide) await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("data-senior", "on");
}

test("guides index links to every guide, each renders with help and sharing", async ({ page }) => {
  await page.goto("/guides");
  for (const slug of GUIDES) {
    await expect(page.locator(`a[href="/guides/${slug}"]`)).toBeVisible();
  }
  await page.goto("/guides/banking");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/what your bank will never ask/i);
  await expect(page.locator("#main").getByRole("link", { name: "Call 1930" })).toHaveAttribute("href", "tel:1930");
  await expect(page.getByRole("button", { name: "Share this guide" })).toBeVisible();
  await expect(page.getByText(/Reviewed 4 Dec 2026/)).toBeVisible();
});

test("unknown guide is a real 404", async ({ page }) => {
  expect((await page.goto("/guides/not-a-guide"))?.status()).toBe(404);
});

test("larger text: enlarges the whole page, is remembered, skips the intro, and can be turned off", async ({ page }) => {
  await page.goto("/guides/seniors");
  const before = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  await turnOnLargerText(page);
  const after = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(before).toBe(16);
  expect(after).toBe(19);

  // Remembered on this device and applied before first paint (no intro video either).
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-senior", "on");
  await expect(page.getByTestId("intro-overlay")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Turn it off from the seniors guide's own switch.
  await page.goto("/guides/seniors");
  await page.getByRole("button", { name: "Larger text is on" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-senior", "on");
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-senior", "on");
});

test("larger text: no sideways scrolling at 360px and no accessibility violations", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/guides/seniors?nointro");
  await turnOnLargerText(page);
  for (const path of ["/?nointro", "/check", "/guides/seniors", "/learn", "/help", "/tools/password"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
  await page.goto("/guides/seniors");
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});
