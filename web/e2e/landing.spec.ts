import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("FAQ answers open and close with the keyboard", async ({ page }) => {
  await page.goto("/?nointro");
  await page.waitForLoadState("networkidle");
  const q = page.getByText("Do I need an account?");
  const answer = page.getByText("No. An account adds your security overview");
  await expect(answer).toBeHidden();
  // Topics are closed rows; open "Accounts and sign-in" first, then the question inside it.
  await page.locator("#faq summary", { hasText: "Accounts and sign-in" }).focus();
  await page.keyboard.press("Enter");
  await expect(q).toBeVisible();
  await q.focus();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(answer).toBeHidden();
});

test("landing sections are present and their actions lead somewhere real", async ({ page }) => {
  await page.goto("/?nointro");
  for (const name of ["What a check shows you", "Free account, more protection", "How we handle your data", "Questions people ask"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  // The preview is labelled as an example, never as a real scan.
  await expect(page.getByText("Demonstration, not a live scan")).toBeVisible();

  await page.getByRole("link", { name: "Create free account" }).click();
  await expect(page).toHaveURL(/\/register$/);
  await page.goBack();
  await page.getByRole("link", { name: "Read the privacy notice" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
});

test("footer FAQ link jumps to the FAQ", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("contentinfo").getByRole("link", { name: "FAQ" }).click();
  await expect(page).toHaveURL(/\/#faq$/);
  await expect(page.getByRole("heading", { name: "Questions people ask" })).toBeInViewport();
});

test("FAQ is translated (Hindi)", async ({ page }) => {
  await page.goto("/hi?nointro");
  await expect(page.getByRole("heading", { level: 2, name: "लोग क्या पूछते हैं" })).toBeVisible();
});
