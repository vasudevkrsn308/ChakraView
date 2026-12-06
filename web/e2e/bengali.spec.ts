import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Bengali home page is in Bengali with the right page language", async ({ page }) => {
  await page.goto("/bn?nointro");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("আপনার ডিজিটাল জগৎ");
  await expect(page.getByRole("link", { name: "কিছু যাচাই করুন" }).first()).toHaveAttribute("href", "/bn/check");
});

test("language switch offers Bengali and keeps the page", async ({ page }) => {
  const openMenu = async (label: string) => {
    const menu = page.getByRole("button", { name: label });
    if (await menu.isVisible()) await menu.click();
  };
  await page.goto("/check?mode=link");
  await page.waitForLoadState("networkidle");
  await openMenu("Open menu");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("bn");
  await expect(page).toHaveURL(/\/bn\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("সন্দেহজনক কিছু যাচাই করুন");
});

test("a link check in Bengali returns Bengali findings", async ({ page }) => {
  await page.goto("/bn/check?mode=link");
  await page.getByLabel("লিংক এখানে পেস্ট করুন").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "এই লিংক যাচাই করুন" }).click();
  await expect(page.getByRole("heading", { name: /বেশি ঝুঁকি|অত্যন্ত ঝুঁকি/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("“SBI”-এর নাম নেয়, কিন্তু তার সরকারি ওয়েবসাইট নয়").first()).toBeVisible();
});

// Every Bengali page: no run of 4+ English words (brand names, menu labels inside guides like
// "Two-step verification" and product names are short and allowed).
const PAGES = [
  "/bn", "/bn/check", "/bn/tools", "/bn/learn", "/bn/learn/practice", "/bn/learn/spot-a-phishing-message",
  "/bn/learn/upi-receiving-vs-paying", "/bn/learn/otp-pin-password", "/bn/learn/fake-calls-digital-arrest",
  "/bn/guides", "/bn/guides/upi", "/bn/guides/banking", "/bn/guides/whatsapp", "/bn/guides/shopping",
  "/bn/guides/seniors", "/bn/alerts", "/bn/help", "/bn/complaint", "/bn/checkup", "/bn/tools/password",
  "/bn/about", "/bn/privacy", "/bn/terms", "/bn/login", "/bn/register", "/bn/forgot-password",
];
const ENGLISH_RUN = /\b(?!ChakraView|National|Cyber|Crime)[A-Za-z']{3,}(?:[ ][A-Za-z']{2,}){3,}/;

for (const path of PAGES) {
  test(`no English sentences left on ${path}`, async ({ page }) => {
    const res = await page.goto(`${path}?nointro`);
    expect(res?.status()).toBe(200);
    const text = await page.locator("body").innerText();
    const lines = text.split("\n").filter((l) => ENGLISH_RUN.test(l));
    expect(lines).toEqual([]);
  });
}

for (const path of ["/bn", "/bn/check", "/bn/help", "/bn/learn/spot-a-phishing-message", "/bn/guides/upi", "/bn/checkup"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${path}?nointro`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
