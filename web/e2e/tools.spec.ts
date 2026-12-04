import { expect, test } from "@playwright/test";

// Fictional inputs only (.test / reserved-style domains, invented numbers).
test.describe("Scam Detection Center (live API)", () => {
  test("flags a look-alike bank link and shows evidence, limits and next steps", async ({ page }) => {
    await page.goto("/check?mode=link");
    await page.getByLabel("Paste the link").fill("http://sbi-kyc-update.example-alerts.top/verify-account");
    await page.getByRole("button", { name: "Check this link" }).click();
    const result = page.getByRole("region", { name: "Result" }).first();
    await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Mentions “SBI” but isn't its official website").first()).toBeVisible();
    await expect(page.getByText("What we couldn't verify")).toBeVisible();
    await expect(page.getByText("Google Safe Browsing").first()).toBeVisible();
    await expect(result).not.toContainText("100% safe");
  });

  test("an unchecked clean link is 'Unable to verify', never 'safe'", async ({ page }) => {
    await page.goto("/check?mode=link");
    await page.getByLabel("Paste the link").fill("https://www.example.com/");
    await page.getByRole("button", { name: "Check this link" }).click();
    await expect(page.getByRole("heading", { name: "Unable to verify" })).toBeVisible({ timeout: 15_000 });
  });

  test("rejects a javascript: link with a clear field error", async ({ page }) => {
    await page.goto("/check?mode=link");
    await page.getByLabel("Paste the link").fill("javascript:alert(1)");
    await page.getByRole("button", { name: "Check this link" }).click();
    await expect(page.getByText("It's a type of link we never open")).toBeVisible();
  });

  test("detects a fake KYC message", async ({ page }) => {
    await page.goto("/check?mode=message");
    await page
      .getByLabel("Paste the message")
      .fill("Dear customer your KYC has expired. Account will be blocked today. Share the OTP to update immediately.");
    await page.getByRole("button", { name: "Check this message" }).click();
    await expect(page.getByRole("heading", { name: /High risk|Critical risk/ })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Asks for an OTP, PIN or card code").first()).toBeVisible();
  });

  test("a 'digital arrest' call is critical and says to hang up", async ({ page }) => {
    await page.goto("/check?mode=call");
    await page.getByText("Police, CBI, customs or government").click();
    await page.getByText("Join a video call").click();
    await page.getByText("Threatened arrest or legal action").click();
    await page.getByRole("button", { name: "Check this call" }).click();
    await expect(page.getByRole("heading", { name: "Critical risk" })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/End the call/)).toBeVisible();
  });

  test("validation: call mode needs a caller", async ({ page }) => {
    await page.goto("/check?mode=call");
    await page.getByRole("button", { name: "Check this call" }).click();
    await expect(page.getByText("Choose who the caller said they were.")).toBeVisible();
  });
});

test.describe("Password tools (no network)", () => {
  test("generates a password locally and scores a weak one as weak", async ({ page }) => {
    // Typed/generated passwords must never leave the browser. (The site may still ask
    // "am I signed in?" via GET /auth/me, which carries no password.)
    const leaks: string[] = [];
    const typed = ["password123", "correct-Horse-battery-staple-91!"];
    page.on("request", (r) => {
      const body = r.postData() ?? "";
      const sent = r.url() + body;
      if (r.method() !== "GET" && r.url().includes("/api/")) leaks.push(`${r.method()} ${r.url()}`);
      if (typed.some((p) => sent.includes(p))) leaks.push(`password in ${r.url()}`);
    });
    await page.goto("/tools/password");
    const out = page.getByLabel("Generated password");
    await expect(out).toHaveText(/^\S{16}$/);
    const first = await out.textContent();
    await page.getByRole("button", { name: "Make a new password" }).click();
    await expect(out).not.toHaveText(first ?? "");

    await page.getByLabel("Type a password to test").fill("password123");
    await expect(page.getByText(/^(Very weak|Weak)$/)).toBeVisible({ timeout: 10_000 });
    await page.getByLabel("Type a password to test").fill("correct-Horse-battery-staple-91!");
    await expect(page.getByText(/^(Strong|Very strong)$/)).toBeVisible({ timeout: 10_000 });
    const generated = (await out.textContent()) ?? "";
    expect(leaks.filter((l) => l.includes(generated) || l.startsWith("password") || !l.startsWith("GET"))).toEqual([]);
  });
});

test("every nav link leads to a real page", async ({ page }) => {
  for (const path of ["/check", "/tools", "/learn", "/help", "/about", "/privacy", "/terms", "/tools/password", "/guides/upi", "/learn/practice", "/guides", "/guides/banking", "/guides/whatsapp", "/guides/shopping", "/guides/seniors", "/complaint"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});
