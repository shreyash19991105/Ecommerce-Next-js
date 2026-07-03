import { expect, test } from "@playwright/test";

test.describe("home page", () => {
  test("renders the hero and primary CTAs", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /browse products/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /admin dashboard/i })).toBeVisible();
  });
});
