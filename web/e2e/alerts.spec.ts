import { expect, test } from "@playwright/test";

// The exact official hosts the page may link to (verified 5 Dec 2026, web/src/content/alerts.ts).
const OFFICIAL_HOSTS = [
  "rbikehtahai.rbi.org.in",
  "www.cert-in.org.in",
  "factcheck.pib.gov.in",
  "sancharsaathi.gov.in",
  "sachet.rbi.org.in",
  "cybercrime.gov.in",
];

test("official scam alerts page links only to official sites and offers 1930", async ({ page }) => {
  await page.goto("/alerts");
  await expect(page.getByRole("heading", { level: 1, name: "Official scam alerts" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Lost money? Call 1930 now." })).toHaveAttribute("href", "tel:1930");

  const external = page.locator('main a[target="_blank"]');
  await expect(external).toHaveCount(6);
  for (const href of await external.evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href))) {
    expect(OFFICIAL_HOSTS, href).toContain(new URL(href).hostname);
    expect(href.startsWith("https://"), href).toBe(true);
  }
  for (const rel of await external.evaluateAll((els) => els.map((e) => e.getAttribute("rel")))) {
    expect(rel).toContain("noopener");
  }
});
