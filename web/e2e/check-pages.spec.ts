import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  ["link", "Check a link"],
  ["message", "Check a message"],
  ["qr", "Check a QR code"],
  ["call", "Check a phone call"],
] as const;

test("four separate check pages, each with its own form and tips", async ({ page }) => {
  for (const [kind, title] of PAGES) {
    await page.goto(`/check/${kind}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    // No type switcher on a dedicated page.
    await expect(page.getByRole("radiogroup", { name: "What are you checking?" })).toHaveCount(0);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => v.id), kind).toEqual([]);
  }
  expect((await page.goto("/check/nonsense"))?.status()).toBe(404);
});

test("the link page runs a real check", async ({ page }) => {
  await page.goto("/check/link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });
});

test("Hindi check page is translated", async ({ page }) => {
  await page.goto("/hi/check/message");
  await expect(page.getByRole("heading", { level: 1, name: "मैसेज जाँचें" })).toBeVisible();
});
