import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Hindi home page is in Hindi with the right page language", async ({ page }) => {
  await page.goto("/hi?nointro");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("आपकी डिजिटल दुनिया");
  await expect(page.getByRole("link", { name: "कुछ जाँचें" }).first()).toHaveAttribute("href", "/hi/check");
});

test("language switch moves between English and Hindi on the same page", async ({ page }) => {
  // On phones the switch lives in the menu.
  const openMenu = async (label: string) => {
    const menu = page.getByRole("button", { name: label });
    if (await menu.isVisible()) await menu.click();
  };
  await page.goto("/check?mode=link");
  await page.waitForLoadState("networkidle");
  await openMenu("Open menu");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("hi");
  await expect(page).toHaveURL(/\/hi\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("कुछ संदिग्ध जाँचें");
  await page.waitForLoadState("networkidle");
  await openMenu("मेन्यू खोलें");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("en");
  await expect(page).toHaveURL(/\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Check something suspicious");
});

test("a link check in Hindi returns Hindi findings", async ({ page }) => {
  await page.goto("/hi/check?mode=link");
  await page.getByLabel("लिंक यहाँ चिपकाएँ").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "यह लिंक जाँचें" }).click();
  await expect(page.getByRole("heading", { name: /ज़्यादा खतरा|बहुत ज़्यादा खतरा/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("“SBI” का नाम लेता है, पर उसकी आधिकारिक वेबसाइट नहीं है").first()).toBeVisible();
});

for (const path of ["/hi", "/hi/check", "/hi/help", "/hi/learn/spot-a-phishing-message", "/hi/guides/upi", "/hi/checkup"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path.includes("?") ? path : `${path}?nointro`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
