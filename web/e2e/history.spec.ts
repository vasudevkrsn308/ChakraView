import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("check history lists, filters and deletes the user's own checks", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/register");
  await page.getByLabel("Email address").fill(`hist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`);
  await page.getByLabel("Create a password").fill("blue-river-mango-42");
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });

  await page.goto("/dashboard/history");
  await expect(page.getByText("No checks yet.", { exact: false })).toBeVisible({ timeout: 20_000 });

  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });

  await page.goto("/dashboard/history");
  await expect(page.getByText("Link · example-alerts.top")).toBeVisible({ timeout: 20_000 });
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  await page.getByLabel("Result").selectOption("clear");
  await expect(page.getByText("No checks match these filters.")).toBeVisible();
  await page.getByLabel("Result").selectOption("risky");
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Entry deleted.").first()).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await expect(page.getByText("No checks yet.", { exact: false })).toBeVisible({ timeout: 20_000 });
});
