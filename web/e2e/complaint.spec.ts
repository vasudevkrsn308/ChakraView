import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Fictional details only. They must never appear in any network request.
const SECRET_UTR = "498812345678";
const SUSPECT_PHONE = "98•••00011-FICTIONAL";
const SUSPECT_UPI = "refund.desk.fake@ybl";

test("complaint assistant: guided steps, summary, download, and nothing leaves the device", async ({ page }) => {
  test.setTimeout(90_000);
  const leaks: string[] = [];
  page.on("request", (r) => {
    const sent = decodeURIComponent(r.url()) + (r.postData() ?? "");
    if ([SECRET_UTR, SUSPECT_UPI, "FICTIONAL"].some((s) => sent.includes(s))) leaks.push(r.url());
  });

  await page.goto("/complaint");
  await expect(page.getByText("Step 1 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Choose what happened to continue.")).toBeVisible();

  await page.getByText("Money was taken from my account").click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "When and how" })).toBeFocused();
  await page.getByLabel("Date it happened").fill("2026-12-03");
  await page.getByText("WhatsApp", { exact: true }).click();
  await page.getByText("Phone call", { exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Choose yes or no to continue.")).toBeVisible();
  await page.getByText("Yes", { exact: true }).click();
  await page.getByLabel("Your bank or payment app").fill("Example Bank");
  await page.getByLabel("Amount (₹)").fill("12000");
  await page.getByLabel("Transaction reference / UTR").fill(SECRET_UTR);
  await page.getByRole("button", { name: "Add another payment" }).click();
  await page.getByLabel("Amount (₹)").nth(1).fill("3,500");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("Their phone numbers").fill(SUSPECT_PHONE);
  await page.getByLabel("UPI IDs or bank accounts they used").fill(SUSPECT_UPI);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Describe what happened").fill("A caller said my refund was stuck and asked me to approve a request.");
  await page.getByRole("button", { name: "Create my summary" }).click();

  await expect(page.getByRole("heading", { name: "Your complaint summary is ready" })).toBeFocused();
  const summary = page.getByTestId("complaint-summary");
  await expect(summary).toContainText("Type of incident: Money was taken from my account");
  await expect(summary).toContainText("Total lost: ₹15,500");
  await expect(summary).toContainText(`Reference / UTR: ${SECRET_UTR}`);
  await expect(summary).toContainText(SUSPECT_UPI);
  await expect(summary).toContainText("How they contacted me: WhatsApp, Phone call");
  await expect(page.getByRole("region", { name: "Urgent" }).getByRole("link", { name: "Call 1930" })).toBeVisible();
  await expect(page.getByText("Transaction reference (UTR) numbers and screenshots of each payment")).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download" }).click()]);
  expect(download.suggestedFilename()).toBe("complaint-summary-2026-12-03.txt");
  const file = fs.readFileSync((await download.path())!, "utf8");
  expect(file).toContain(SECRET_UTR);

  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);

  // Back to editing keeps answers; start over clears them.
  await page.getByRole("button", { name: "Edit my answers" }).click();
  await expect(page.getByLabel("Describe what happened")).toHaveValue(/refund was stuck/);
  await page.getByRole("button", { name: "Create my summary" }).click();
  await page.getByRole("button", { name: "Start over (clears everything)" }).click();
  await expect(page.getByText("Step 1 of 5")).toBeVisible();

  expect(leaks).toEqual([]);
});

test("help page links to the complaint assistant", async ({ page }) => {
  await page.goto("/help");
  await page.getByRole("link", { name: /Prepare your complaint first/ }).click();
  await expect(page).toHaveURL(/\/complaint$/);
});
