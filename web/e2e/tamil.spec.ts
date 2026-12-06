import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Tamil home page is in Tamil with the right page language", async ({ page }) => {
  await page.goto("/ta?nointro");
  await expect(page.locator("html")).toHaveAttribute("lang", "ta-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("உங்கள் டிஜிட்டல் உலகம்");
  await expect(page.getByRole("link", { name: "ஏதாவது சரிபாருங்கள்" }).first()).toHaveAttribute("href", "/ta/check");
});

test("language switch offers Tamil and keeps the page", async ({ page }) => {
  const openMenu = async (label: string) => {
    const menu = page.getByRole("button", { name: label });
    if (await menu.isVisible()) await menu.click();
  };
  await page.goto("/check?mode=link");
  await page.waitForLoadState("networkidle");
  await openMenu("Open menu");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("ta");
  await expect(page).toHaveURL(/\/ta\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("சந்தேகமான ஒன்றைச் சரிபாருங்கள்");
});

test("a link check in Tamil returns Tamil findings", async ({ page }) => {
  await page.goto("/ta/check?mode=link");
  await page.getByLabel("லிங்கை இங்கே ஒட்டுங்கள்").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "இந்த லிங்கைச் சரிபாருங்கள்" }).click();
  await expect(page.getByRole("heading", { name: /அதிக அபாயம்|மிக அதிக அபாயம்/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("“SBI”-ஐக் குறிப்பிடுகிறது, ஆனால் அதன் அதிகாரப்பூர்வ இணையதளம் அல்ல").first()).toBeVisible();
});

// Every Tamil page: no run of 4+ English words (brand names, menu labels inside guides like
// "Two-step verification" and product names are short and allowed).
const PAGES = [
  "/ta", "/ta/check", "/ta/tools", "/ta/learn", "/ta/learn/practice", "/ta/learn/spot-a-phishing-message",
  "/ta/learn/upi-receiving-vs-paying", "/ta/learn/otp-pin-password", "/ta/learn/fake-calls-digital-arrest",
  "/ta/guides", "/ta/guides/upi", "/ta/guides/banking", "/ta/guides/whatsapp", "/ta/guides/shopping",
  "/ta/guides/seniors", "/ta/alerts", "/ta/help", "/ta/complaint", "/ta/checkup", "/ta/tools/password",
  "/ta/about", "/ta/privacy", "/ta/terms", "/ta/login", "/ta/register", "/ta/forgot-password",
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

for (const path of ["/ta", "/ta/check", "/ta/help", "/ta/learn/spot-a-phishing-message", "/ta/guides/upi", "/ta/checkup"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${path}?nointro`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
