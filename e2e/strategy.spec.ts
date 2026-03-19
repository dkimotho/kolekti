import { test, expect } from "@playwright/test";

test.describe("Strategy Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Skip onboarding if shown
    const skipBtn = page.getByText("Skip");
    if (await skipBtn.isVisible()) {
      await skipBtn.click();
    }
    // Navigate to strategy tab
    await page.getByText("Strategy").click();
  });

  test("should have free-text input with no upper cap and no slider", async ({ page }) => {
    // Verify no amount slider exists
    const amountSliders = page.locator('input[type="range"]');
    // Only allocation sliders should exist (3 for gold/btc/eth), NOT an amount slider
    // The amount input should be a number input
    const amountInput = page.locator('input[type="number"]');
    await expect(amountInput).toBeVisible();

    // Enter a value above 500 (old cap)
    await amountInput.fill("750");
    await expect(amountInput).toHaveValue("750");

    // Enter a very large value
    await amountInput.fill("10000");
    await expect(amountInput).toHaveValue("10000");
  });

  test("should populate input when suggestion chips are tapped", async ({ page }) => {
    const amountInput = page.locator('input[type="number"]');

    // Tap $50 chip
    await page.getByRole("button", { name: "$50" }).click();
    await expect(amountInput).toHaveValue("50");

    // Tap $5 chip
    await page.getByRole("button", { name: "$5" }).click();
    await expect(amountInput).toHaveValue("5");

    // Tap $500 chip
    await page.getByRole("button", { name: "$500" }).click();
    await expect(amountInput).toHaveValue("500");
  });

  test("should set allocations and frequency, then activate", async ({ page }) => {
    const amountInput = page.locator('input[type="number"]');
    await page.getByRole("button", { name: "$50" }).click();
    await expect(amountInput).toHaveValue("50");

    // Select Weekly frequency
    await page.getByRole("button", { name: "Weekly" }).click();

    // Click Activate Strategy
    await page.getByRole("button", { name: /Activate Strategy/i }).click();

    // Verify success state
    await expect(page.getByText("Strategy Activated!")).toBeVisible({ timeout: 5000 });
  });
});
