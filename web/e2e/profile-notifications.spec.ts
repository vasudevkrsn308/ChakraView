import { expect, test } from "@playwright/test";

test("display name saves, and a risky check shows up in the notifications bell", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/register");
  await page.getByLabel("Email address").fill(`pn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`);
  await page.getByLabel("Create a password").fill("blue-river-mango-42");
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });

  await page.goto("/settings");
  await page.getByLabel("Display name").fill("Asha");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(page.getByText("Name saved.").first()).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await expect(page.getByLabel("Display name")).toHaveValue("Asha", { timeout: 20_000 });

  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });

  await page.goto("/dashboard");
  const bell = page.getByRole("button", { name: "Notifications, 1 new" });
  await expect(bell).toBeVisible({ timeout: 20_000 });
  await bell.click();
  await expect(page.getByText("High-risk result: example-alerts.top")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
});
