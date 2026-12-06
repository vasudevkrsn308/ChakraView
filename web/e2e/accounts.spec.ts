import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Accounts are created on the Neon `test` branch with unique throwaway emails.
const PW = "orange-kite-river-58";
const unique = () => `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

async function registerNew(page: Page, email: string) {
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Create a password").fill(PW);
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
}

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
}

test("private pages redirect to sign in", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("full account journey: register, check, save, learn, settings, sign out, delete", async ({ page }) => {
  test.setTimeout(120_000);
  const email = unique();
  await registerNew(page, email);

  // New account: honest empty dashboard + onboarding, no fake numbers.
  await expect(page.getByRole("heading", { name: "Your safety dashboard" })).toBeVisible();
  await expect(page.getByText("Get started")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("No checks yet")).toBeVisible({ timeout: 20_000 });
  await axe(page);
  // The public site header offers the way back to the workspace (the workspace has its own sidebar).
  await page.goto("/?nointro");
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    // Sidebar: Dashboard reveals the features, including the workspace Overview.
    await page.waitForLoadState("networkidle");
    const dash = page.locator("aside.site-sidebar").getByRole("button", { name: /Dashboard/ });
    if ((await dash.getAttribute("aria-expanded")) === "false") await dash.click();
    await expect(page.locator("aside.site-sidebar").getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/dashboard");
  } else {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("link", { name: "My dashboard" })).toBeVisible();
    await page.keyboard.press("Escape");
  }

  // Run a check and save it.
  await page.goto("/check?mode=link");
  await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
  await page.getByRole("button", { name: "Check this link" }).click();
  await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Save to my reports" }).click();
  await expect(page.getByText("Saved to your reports.").first()).toBeVisible({ timeout: 20_000 });
  await page.getByRole("link", { name: "View it" }).click();
  await expect(page).toHaveURL(/\/dashboard\/report\?id=/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("example-alerts.top");
  await expect(page.getByText("What we couldn't verify").filter({ visible: true })).toBeVisible();

  // Dashboard now shows the real check and report.
  await page.goto("/dashboard");
  // First dashboard load can wait for the Neon test branch to wake from scale-to-zero.
  await expect(page.getByText("Link · example-alerts.top")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: /example-alerts\.top/ })).toBeVisible();

  // Learning progress saves to the account.
  await page.goto("/learn/otp-pin-password");
  for (const answer of ["No, never share an OTP", "Your email password", "Asks for a second proof, like a code on your phone, when someone signs in"]) {
    await page.getByRole("button", { name: answer }).click();
    await page.getByRole("button", { name: /Next question|See my result/ }).click();
  }
  await expect(page.getByText("Lesson marked complete and saved to your account.")).toBeVisible({ timeout: 20_000 });
  await page.goto("/dashboard");
  await expect(page.getByText("1 of 4")).toBeVisible({ timeout: 20_000 });

  // Settings: devices, password change, sign out, sign back in.
  await page.goto("/settings");
  await expect(page.getByText("This device")).toBeVisible({ timeout: 20_000 });
  await axe(page);
  await page.getByLabel("Current password").fill(PW);
  await page.getByLabel("New password (at least 10 characters)").fill("purple-ocean-lamp-93");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Password changed.").first()).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/\?nointro$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your digital world.");

  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password don't match.")).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Password", { exact: true }).fill("purple-ocean-lamp-93");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });

  // Delete the account.
  await page.goto("/settings");
  await page.getByRole("button", { name: "Delete my account" }).click();
  await page.getByLabel("Enter your password to confirm").fill("purple-ocean-lamp-93");
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page).toHaveURL(/\/\?nointro$/, { timeout: 20_000 });
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("purple-ocean-lamp-93");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password don't match.")).toBeVisible({ timeout: 20_000 });
});

test("signing up twice with the same email offers sign-in", async ({ page, browser }) => {
  const email = unique();
  await registerNew(page, email);
  const other = await browser.newContext();
  const p2 = await other.newPage();
  await p2.goto("/register");
  await p2.getByLabel("Email address").fill(email);
  await p2.getByLabel("Create a password").fill(PW);
  await p2.getByRole("button", { name: "Create my account" }).click();
  await expect(p2.getByText("You already have an account")).toBeVisible({ timeout: 20_000 });
  await expect(p2.getByRole("link", { name: "Sign in instead" })).toBeVisible();
  await other.close();
});

test("sign-in redirect can't be pointed at another website", async ({ page }) => {
  // "/<TAB>/example.org" becomes "//example.org" once a browser strips the tab.
  await page.goto("/register?next=%2F%09%2Fexample.org");
  await page.getByLabel("Email address").fill(unique());
  await page.getByLabel("Create a password").fill(PW);
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/^http:\/\/localhost:3000\/dashboard$/, { timeout: 20_000 });
});
