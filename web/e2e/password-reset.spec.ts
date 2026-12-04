import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

// The test API writes emails to api/.outbox (MAIL_PROVIDER=outbox); nothing is sent.
const OUTBOX = path.join(__dirname, "..", "..", "api", ".outbox");
const PW = "orange-kite-river-58";
const NEW_PW = "maple-cloud-drum-61";

async function latestEmailTo(to: string): Promise<{ subject: string; text: string }> {
  for (let i = 0; i < 40; i++) {
    if (fs.existsSync(OUTBOX)) {
      const mails = fs
        .readdirSync(OUTBOX)
        .sort()
        .reverse()
        .map((f) => JSON.parse(fs.readFileSync(path.join(OUTBOX, f), "utf8")) as { to: string; subject: string; text: string });
      const hit = mails.find((m) => m.to === to);
      if (hit) return hit;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`no email to ${to}`);
}

test("forgot password: email link resets the password and old one stops working", async ({ page }) => {
  test.setTimeout(120_000);
  const email = `reset-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Create a password").fill(PW);
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
  await page.goto("/settings");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/\?nointro$/, { timeout: 20_000 });

  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  // The sign-in page stays mounted but hidden after client navigation (React Activity).
  await page.getByLabel("Email address").filter({ visible: true }).fill(email);
  await page.getByRole("button", { name: "Send me a reset link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible({ timeout: 20_000 });

  const mail = await latestEmailTo(email);
  expect(mail.subject).toBe("Reset your ChakraView password");
  const link = mail.text.match(/http:\/\/localhost:3000\/reset-password#token=[\w-]+/)?.[0];
  expect(link).toBeTruthy();

  await page.goto(link!);
  await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
  await expect(page).toHaveURL(/\/reset-password$/); // secret removed from the address bar (incl. the #fragment)
  await page.getByLabel("New password").fill(NEW_PW);
  await page.getByLabel("Type it again").fill("does-not-match-12");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText("The two passwords don't match.")).toBeVisible();
  await page.getByLabel("Type it again").fill(NEW_PW);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByRole("heading", { name: "Password changed" })).toBeVisible({ timeout: 20_000 });

  // The same link can't be used twice. (Open it fresh, as from the email: a fragment-only
  // change on the same page would not reload it.)
  await page.goto("about:blank");
  await page.goto(link!);
  await page.getByLabel("New password").fill("another-good-one-77");
  await page.getByLabel("Type it again").fill("another-good-one-77");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText(/expired or was already used/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Request a new link" })).toBeVisible();

  // Old password fails, new one works.
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password don't match.")).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Password", { exact: true }).fill(NEW_PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
});

test("unknown email gets the same 'check your email' answer", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email address").fill(`nobody-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "Send me a reset link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible({ timeout: 20_000 });
});

test("a link without a token explains what to do", async ({ page }) => {
  await page.goto("/reset-password");
  await expect(page.getByText("This reset link is incomplete")).toBeVisible();
  await expect(page.getByRole("link", { name: "Request a new link" })).toBeVisible();
});
