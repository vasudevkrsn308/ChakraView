import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Telugu home page is in Telugu with the right page language", async ({ page }) => {
  await page.goto("/te?nointro");
  await expect(page.locator("html")).toHaveAttribute("lang", "te-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("మీ డిజిటల్ ప్రపంచం");
  await expect(page.getByRole("link", { name: "ఏదైనా తనిఖీ చేయండి" }).first()).toHaveAttribute("href", "/te/check");
});

test("language switch offers Telugu and keeps the page", async ({ page }) => {
  const openMenu = async (label: string) => {
    const menu = page.getByRole("button", { name: label });
    if (await menu.isVisible()) await menu.click();
  };
  await page.goto("/check?mode=link");
  await page.waitForLoadState("networkidle");
  await openMenu("Open menu");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("te");
  await expect(page).toHaveURL(/\/te\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("అనుమానాస్పదమైన దాన్ని తనిఖీ చేయండి");
});

test("a link check in Telugu returns Telugu findings", async ({ page }) => {
  await page.goto("/te/check?mode=link");
  await page.getByLabel("లింక్‌ను ఇక్కడ పేస్ట్ చేయండి").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "ఈ లింక్‌ను తనిఖీ చేయండి" }).click();
  await expect(page.getByRole("heading", { name: /అధిక ప్రమాదం|అత్యంత ప్రమాదం/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("“SBI” పేరు చెబుతోంది, కానీ దాని అధికారిక వెబ్‌సైట్ కాదు").first()).toBeVisible();
});

// Every Telugu page: no run of 4+ English words (brand names, menu labels inside guides like
// "Two-step verification" and product names are short and allowed).
const PAGES = [
  "/te", "/te/check", "/te/tools", "/te/learn", "/te/learn/practice", "/te/learn/spot-a-phishing-message",
  "/te/learn/upi-receiving-vs-paying", "/te/learn/otp-pin-password", "/te/learn/fake-calls-digital-arrest",
  "/te/guides", "/te/guides/upi", "/te/guides/banking", "/te/guides/whatsapp", "/te/guides/shopping",
  "/te/guides/seniors", "/te/alerts", "/te/help", "/te/complaint", "/te/checkup", "/te/tools/password",
  "/te/about", "/te/privacy", "/te/terms", "/te/login", "/te/register", "/te/forgot-password",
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

for (const path of ["/te", "/te/check", "/te/help", "/te/learn/spot-a-phishing-message", "/te/guides/upi", "/te/checkup"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${path}?nointro`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
