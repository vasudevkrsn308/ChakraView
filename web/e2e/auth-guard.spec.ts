import { expect, test } from "@playwright/test";

test("signed-out visitors are sent to sign-in from account pages (server-side)", async ({ page }) => {
  for (const [path, lang] of [["/dashboard", ""], ["/settings", ""], ["/hi/dashboard", "/hi"]] as const) {
    const res = await page.request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(307);
    expect(res.headers()["location"], path).toMatch(new RegExp(`^${lang}/login\\?next=%2F(dashboard|settings)$`));
  }
  // The free checks are never gated.
  expect((await page.request.get("/check", { maxRedirects: 0 })).status()).toBe(200);
});

test("new accounts see the confirm-email reminder; a broken link is explained", async ({ page }) => {
  const email = `verify-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Create a password").fill("blue-river-mango-42");
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });
  const banner = page.getByRole("region", { name: "Confirm your email" });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Send the link again" }).click();
  await expect(banner).toContainText("Link sent.");

  await page.goto("/verify-email");
  await expect(page.getByText("This link is incomplete.")).toBeVisible();
  // An email link always opens a fresh page (a hash-only change wouldn't reload).
  await page.goto("about:blank");
  await page.goto("/verify-email#token=" + "x".repeat(40));
  await expect(page.getByText("This confirmation link isn't valid.")).toBeVisible();
});
