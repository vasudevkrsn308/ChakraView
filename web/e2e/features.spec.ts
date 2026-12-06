import { expect, test } from "@playwright/test";

// Fictional inputs only.
const SCAM_LINK = "http://sbi-kyc-update.example-alerts.top/verify-account";
const SCAM_SMS = "Dear customer your KYC has expired. Account will be blocked today. Share the OTP to update immediately.";

test("risky link: report options and a family warning that names only the website", async ({ page }) => {
  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill(SCAM_LINK);
  await page.getByRole("button", { name: "Check this link" }).click();
  const actions = page.getByRole("region", { name: "Stop it reaching others" });
  await expect(actions).toBeVisible({ timeout: 15_000 });
  await expect(actions.getByRole("link", { name: /Report at cybercrime\.gov\.in/ })).toHaveAttribute("href", "https://cybercrime.gov.in/");
  await expect(actions.getByRole("link", { name: /Lost money\? Call 1930/ })).toHaveAttribute("href", "tel:1930");
  await expect(actions.getByRole("link", { name: /Chakshu/ })).toHaveCount(0); // websites go to cybercrime.gov.in

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (t: string) => ((window as unknown as { copied: string }).copied = t) },
      configurable: true,
    });
  });
  await actions.getByRole("button", { name: "Copy warning" }).click();
  await expect(actions.getByRole("button", { name: "Copied" })).toBeVisible();
  const text = await page.evaluate(() => (window as unknown as { copied: string }).copied);
  expect(text).toContain('"example-alerts.top"');
  expect(text).not.toContain("verify-account"); // never the full pasted link
  expect(text).toContain("1930");
});

test("risky message: report on Chakshu; warning never contains the message text", async ({ page }) => {
  await page.goto("/check?mode=message");
  await page.getByLabel("Paste the message").fill(SCAM_SMS);
  await page.getByRole("button", { name: "Check this message" }).click();
  const actions = page.getByRole("region", { name: "Stop it reaching others" });
  await expect(actions).toBeVisible({ timeout: 15_000 });
  await expect(actions.getByRole("link", { name: /Report on Chakshu/ })).toHaveAttribute("href", "https://sancharsaathi.gov.in/sfc/");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (t: string) => ((window as unknown as { copied: string }).copied = t) },
      configurable: true,
    });
  });
  await actions.getByRole("button", { name: "Copy warning" }).click();
  const text = await page.evaluate(() => (window as unknown as { copied: string }).copied);
  expect(text).not.toContain("KYC has expired");
  expect(text).not.toContain("OTP to update");
});

test("clean result shows no report/warn block", async ({ page }) => {
  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill("https://www.example.com/");
  await page.getByRole("button", { name: "Check this link" }).click();
  // Either clean outcome, depending on whether the live threat list answered in time.
  await expect(page.getByRole("heading", { name: /^(Unable to verify|No known threat detected)$/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("region", { name: "Stop it reaching others" })).toHaveCount(0);
});

test("safety checkup scores locally, sends nothing, and lists fixes", async ({ page }) => {
  const apiCalls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) apiCalls.push(r.url());
  });
  await page.goto("/checkup");
  const score = page.getByRole("button", { name: "See my score" });
  await expect(score).toBeDisabled();
  const groups = page.locator("fieldset");
  const n = await groups.count();
  expect(n).toBe(12);
  for (let i = 0; i < n; i++) {
    await groups.nth(i).getByText(i === 0 ? "No" : "Yes", { exact: true }).click();
  }
  await expect(page.getByText("All done.")).toBeVisible();
  await score.click();
  await expect(page.getByText(/^\d+$/).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "One thing to fix" })).toBeVisible();
  await expect(page.getByText("Set a screen lock")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/\bsafe\b|100%/i);
  const sent = apiCalls.filter((u) => !u.includes("/auth/me") && !u.includes("/auth/csrf"));
  expect(sent).toEqual([]);
});

test("search engines: robots, sitemap and share picture", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /dashboard");
  expect(robots).toContain("Sitemap:");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/check", "/checkup", "/alerts", "/guides/upi", "/learn/otp-pin-password"]) {
    expect(sitemap).toContain(`${path}</loc>`);
  }
  expect(sitemap).not.toContain("/dashboard");
  const og = await request.get("/opengraph-image");
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toContain("image/png");
});

test("signed-in visitors get a Settings link in the public site menu", async ({ page }) => {
  const email = `settings-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Create a password").fill("blue-river-mango-42");
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });

  // On the public site (the workspace itself has a sidebar).
  await page.goto("/?nointro");
  const menu = page.getByRole("button", { name: "Open menu" });
  await page.waitForLoadState("networkidle");
  if (await menu.isVisible()) await menu.click();
  else {
    // Desktop sidebar: Dashboard reveals the features, Settings among them.
    const dash = page.locator("aside.site-sidebar").getByRole("button", { name: /Dashboard/ });
    if ((await dash.getAttribute("aria-expanded")) === "false") await dash.click();
  }
  await page.getByRole("link", { name: "Settings" }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("heading", { level: 1, name: "Account & security" })).toBeVisible();

  // The desktop menu still fits on one line at 1280 px once signed in.
  if (!(await menu.isVisible())) {
    await page.setViewportSize({ width: 1280, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});
