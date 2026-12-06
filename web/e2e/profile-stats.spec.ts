import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("profile avatar picker and the stats page use only the user's own data", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/register");
  await page.getByLabel("Email address").fill(`ps-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`);
  await page.getByLabel("Create a password").fill("blue-river-mango-42");
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });

  // Profile: pick a built-in avatar; it is remembered.
  await page.goto("/profile");
  await page.getByRole("radio", { name: "Robot 3" }).click();
  await expect(page.getByText("Avatar saved.").first()).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await expect(page.getByRole("radio", { name: "Robot 3" })).toHaveAttribute("aria-checked", "true", { timeout: 20_000 });
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  // Stats: honest empty state, then real numbers after a check and a checkup.
  await page.goto("/dashboard/stats");
  await expect(page.getByText("Your stats will appear after your first check.").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Take the checkup" })).toBeVisible();

  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });

  await page.goto("/checkup");
  const groups = page.locator("fieldset");
  const n = await groups.count();
  for (let i = 0; i < n; i++) await groups.nth(i).getByText("Yes", { exact: true }).click();
  await page.getByRole("button", { name: "See my score" }).click();

  await page.goto("/dashboard/stats");
  const risk = page.getByRole("region", { name: "Results by risk level" });
  await expect(risk.getByText("High or critical")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("img", { name: /Your phone 100/ })).toBeVisible();
});
