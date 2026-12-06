import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// No accounts (owner, 2026-12-06): everything personal is kept on this device.
async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
}

test("sign-in pages are gone", async ({ page }) => {
  for (const p of ["/login", "/register", "/forgot-password"]) {
    expect((await page.goto(p))?.status(), p).toBe(404);
  }
});

test("device journey: check, save, learn, see it on the dashboard, download, erase", async ({ page }) => {
  test.setTimeout(120_000);
  // A fresh device: honest empty dashboard, no fake numbers.
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Your safety dashboard" })).toBeVisible();
  await expect(page.getByText("No checks yet")).toBeVisible({ timeout: 20_000 });
  await axe(page);

  // Run a check and save it.
  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Save to my reports" }).click();
  await expect(page.getByText("Saved to your reports.").first()).toBeVisible();
  await page.getByRole("link", { name: "View it" }).click();
  await expect(page).toHaveURL(/\/dashboard\/report\?id=/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("example-alerts.top");

  // The dashboard shows the real check, kept on this device across reloads.
  await page.goto("/dashboard");
  await expect(page.getByText("Link · example-alerts.top").first()).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await expect(page.getByText("Link · example-alerts.top").first()).toBeVisible({ timeout: 20_000 });

  // Learning progress is counted.
  await page.goto("/learn/otp-pin-password");
  for (const answer of ["No, never share an OTP", "Your email password", "Asks for a second proof, like a code on your phone, when someone signs in"]) {
    await page.getByRole("button", { name: answer }).click();
    await page.getByRole("button", { name: /Next question|See my result/ }).click();
  }
  await expect(page.getByText("Lesson marked complete on this device.")).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByText("1 of 4")).toBeVisible({ timeout: 20_000 });

  // Settings: download a copy, then erase everything on this device.
  await page.goto("/settings");
  await axe(page);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  expect((await download).suggestedFilename()).toBe("chakraview-my-data.json");
  await page.getByRole("button", { name: "Erase everything on this device" }).click();
  await expect(page.getByText("Everything on this device was erased.").first()).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByText("No checks yet")).toBeVisible({ timeout: 20_000 });
});
