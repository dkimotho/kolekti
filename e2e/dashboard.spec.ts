import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Skip onboarding if shown
    const skipBtn = page.getByText("Skip");
    if (await skipBtn.isVisible()) {
      await skipBtn.click();
    }
  });

  test("should render portfolio donut chart and value", async ({ page }) => {
    // Wait for the dashboard to load
    await expect(page.getByText("Your Portfolio")).toBeVisible({ timeout: 5000 });

    // Check total value is displayed
    await expect(page.getByText("Total Value")).toBeVisible();

    // Check asset cards are visible
    await expect(page.getByText("Gold (cXAU)")).toBeVisible();
    await expect(page.getByText("Bitcoin")).toBeVisible();
    await expect(page.getByText("Ethereum")).toBeVisible();
  });

  test("should show USD balance with stablecoin label", async ({ page }) => {
    await expect(page.getByText("USD Balance")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("USDm")).toBeVisible();
  });

  test("should show performance chart", async ({ page }) => {
    await expect(page.getByText("Performance")).toBeVisible({ timeout: 5000 });
  });
});
