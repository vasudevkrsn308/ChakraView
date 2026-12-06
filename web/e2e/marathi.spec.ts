import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Marathi home page is in Marathi with the right page language", async ({ page }) => {
  await page.goto("/mr?nointro");
  await expect(page.locator("html")).toHaveAttribute("lang", "mr-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("तुमचे डिजिटल जग");
  await expect(page.getByRole("link", { name: "काहीतरी तपासा" }).first()).toHaveAttribute("href", "/mr/check");
});

test("language switch offers Marathi and keeps the page", async ({ page }) => {
  const openMenu = async (label: string) => {
    const menu = page.getByRole("button", { name: label });
    if (await menu.isVisible()) await menu.click();
  };
  await page.goto("/check?mode=link");
  await page.waitForLoadState("networkidle");
  await openMenu("Open menu");
  await page.getByRole("combobox").filter({ visible: true }).first().selectOption("mr");
  await expect(page).toHaveURL(/\/mr\/check/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("संशयास्पद काहीतरी तपासा");
});

test("a link check in Marathi returns Marathi findings", async ({ page }) => {
  await page.goto("/mr/check?mode=link");
  await page.getByLabel("लिंक इथे पेस्ट करा").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "हा लिंक तपासा" }).click();
  await expect(page.getByRole("heading", { name: /जास्त धोका|अत्यंत धोका/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("“SBI” चे नाव घेतो, पण त्याची अधिकृत वेबसाइट नाही").first()).toBeVisible();
});

// Every Marathi page: no run of 4+ English words (brand names, menu labels inside guides like
// "Two-step verification" and product names are short and allowed).
const PAGES = [
  "/mr", "/mr/check", "/mr/tools", "/mr/learn", "/mr/learn/practice", "/mr/learn/spot-a-phishing-message",
  "/mr/learn/upi-receiving-vs-paying", "/mr/learn/otp-pin-password", "/mr/learn/fake-calls-digital-arrest",
  "/mr/guides", "/mr/guides/upi", "/mr/guides/banking", "/mr/guides/whatsapp", "/mr/guides/shopping",
  "/mr/guides/seniors", "/mr/alerts", "/mr/help", "/mr/complaint", "/mr/checkup", "/mr/tools/password",
  "/mr/about", "/mr/privacy", "/mr/terms", "/mr/login", "/mr/register", "/mr/forgot-password",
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

for (const path of ["/mr", "/mr/check", "/mr/help", "/mr/learn/spot-a-phishing-message", "/mr/guides/upi", "/mr/checkup"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${path}?nointro`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
