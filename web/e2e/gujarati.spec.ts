import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Gujarati home page is in Gujarati with the right page language", async ({ page }) => {
  await page.goto("/gu?nointro");
  await expect(page.locator("html")).toHaveAttribute("lang", "gu-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("તમારી ડિજિટલ દુનિયા");
  await expect(page.getByRole("link", { name: "કંઈક તપાસો" }).first()).toHaveAttribute("href", "/gu/check");
});

test("language switch offers Gujarati and keeps the page", async ({ page }) => {
  const openMenu = async (label: string) => {
    const menu = page.getByRole("button", { name: label });
    if (await menu.isVisible()) await menu.click();
  };
  await page.goto("/check?mode=link");
  await page.waitForLoadState("networkidle");
  await openMenu("Open menu");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("gu");
  await expect(page).toHaveURL(/\/gu\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("શંકાસ્પદ કંઈક તપાસો");
});

test("a link check in Gujarati returns Gujarati findings", async ({ page }) => {
  await page.goto("/gu/check?mode=link");
  await page.getByLabel("લિંક અહીં પેસ્ટ કરો").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "આ લિંક તપાસો" }).click();
  await expect(page.getByRole("heading", { name: /ઊંચું જોખમ|અત્યંત જોખમ/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("“SBI”નું નામ લે છે, પણ તેની સત્તાવાર વેબસાઇટ નથી").first()).toBeVisible();
});

// Every Gujarati page: no run of 4+ English words (brand names, menu labels inside guides like
// "Two-step verification" and product names are short and allowed).
const PAGES = [
  "/gu", "/gu/check", "/gu/tools", "/gu/learn", "/gu/learn/practice", "/gu/learn/spot-a-phishing-message",
  "/gu/learn/upi-receiving-vs-paying", "/gu/learn/otp-pin-password", "/gu/learn/fake-calls-digital-arrest",
  "/gu/guides", "/gu/guides/upi", "/gu/guides/banking", "/gu/guides/whatsapp", "/gu/guides/shopping",
  "/gu/guides/seniors", "/gu/alerts", "/gu/help", "/gu/complaint", "/gu/checkup", "/gu/tools/password",
  "/gu/about", "/gu/privacy", "/gu/terms", "/gu/login", "/gu/register", "/gu/forgot-password",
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

for (const path of ["/gu", "/gu/check", "/gu/help", "/gu/learn/spot-a-phishing-message", "/gu/guides/upi", "/gu/checkup"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${path}?nointro`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
