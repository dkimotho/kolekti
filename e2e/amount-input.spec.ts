import { test, expect } from "@playwright/test";

test.describe("Amount Input Validation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Skip onboarding
    const skipBtn = page.getByText("Skip");
    if (await skipBtn.isVisible()) {
      await skipBtn.click();
    }
    // Navigate to strategy tab
    await page.getByText("Strategy").click();
  });

  test("should NOT have a slider for amount selection", async ({ page }) => {
    // The strategy page should have a number input, NOT a range slider for amount
    const numberInput = page.locator('input[type="number"]');
    await expect(numberInput).toBeVisible();

    // Check the label says the right thing
    await expect(page.getByText("How much would you like to invest each time?")).toBeVisible();

    // Verify "Monthly Amount" label does NOT exist
    await expect(page.getByText("Monthly Amount")).not.toBeVisible();
    await expect(page.getByText("per month")).not.toBeVisible();
  });

  test("should accept values above 500 (no cap)", async ({ page }) => {
    const input = page.locator('input[type="number"]');
    await input.fill("1000");
    await expect(input).toHaveValue("1000");

    await input.fill("99999");
    await expect(input).toHaveValue("99999");
  });

  test("should show validation error when trying to activate with $0", async ({ page }) => {
    const input = page.locator('input[type="number"]');
    // Clear the input (set to 0)
    await input.fill("0");

    // Try to activate
    await page.getByRole("button", { name: /Activate Strategy/i }).click();

    // Check for validation error
    await expect(page.getByText("Please enter an amount greater than $0")).toBeVisible();
  });

  test("should show suggestion chips for $5, $50, $500", async ({ page }) => {
    await expect(page.getByRole("button", { name: "$5" })).toBeVisible();
    await expect(page.getByRole("button", { name: "$50" })).toBeVisible();
    await expect(page.getByRole("button", { name: "$500" })).toBeVisible();
  });

  test("should show helper text about no minimums", async ({ page }) => {
    await expect(page.getByText("Enter any amount in USD. No minimums.")).toBeVisible();
  });
});
