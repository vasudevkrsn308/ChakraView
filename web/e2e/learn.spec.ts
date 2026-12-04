import { expect, test } from "@playwright/test";

test("lesson quiz gives feedback, scores, and saves progress on this device", async ({ page }) => {
  await page.goto("/learn/upi-receiving-vs-paying");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/UPI: receiving money never needs your PIN/);
  await expect(page.getByText("Fictional example: not a real message")).toBeVisible();

  // Q1 correct, Q2 wrong, Q3 correct
  await page.getByRole("button", { name: "No, entering the PIN would send money out" }).click();
  await expect(page.getByText(/^Correct\./)).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("button", { name: "Approve it to get the cashback" }).click();
  await expect(page.getByText(/^Not quite\./)).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("button", { name: "The name of who you're paying and the amount" }).click();
  await page.getByRole("button", { name: "See my result" }).click();
  await expect(page.getByText("You got 2 of 3 right.")).toBeVisible();
  await expect(page.getByText("Lesson marked complete on this device.")).toBeVisible();

  await page.goto("/learn");
  await expect(page.getByText("Done · 2/3")).toBeVisible();
  await expect(page.getByText("You've completed 1 of 4 lessons on this device.")).toBeVisible();
});

test("practice game: answer all 8 and get a score", async ({ page }) => {
  await page.goto("/learn/practice");
  await expect(page.getByText("Simulation: all messages are fictional")).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await expect(page.getByText(`Message ${i + 1} of 8`)).toBeVisible();
    await page.getByRole("button", { name: "Looks like a scam" }).click();
    await expect(page.getByText(/Correct\.|Not quite\./)).toBeVisible();
    await page.getByRole("button", { name: i < 7 ? "Next message" : "See my score" }).click();
  }
  // 5 of 8 messages are scams, so always answering "scam" scores 5.
  await expect(page.getByText("You spotted 5 of 8")).toBeVisible();
});

test("unknown lesson returns 404", async ({ page }) => {
  const res = await page.goto("/learn/not-a-real-lesson");
  expect(res?.status()).toBe(404);
});
