import { expect, test } from "@playwright/test";

test("unknown addresses get the branded 404 in the right language", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "This page doesn't exist" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Get help now" })).toHaveAttribute("href", "/help");

  const hi = await page.goto("/hi/kuch-nahi");
  expect(hi?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "यह पेज मौजूद नहीं है" })).toBeVisible();
  await expect(page.getByRole("link", { name: "होम पर जाएँ" })).toHaveAttribute("href", "/hi");
});
