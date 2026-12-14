import { test, expect, devices } from "@playwright/test";

/** Mobile-viewport specs — device override at top level (required by Playwright). */
test.use({ ...devices["Pixel 5"] });

test("bottom nav has exactly 6 destinations", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: /primary/i });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("link")).toHaveCount(6);
});

test("home page shows the PRD-agreed sections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/featured brands/i)).toBeVisible();
  await expect(page.getByText(/start selling on shopnekt/i)).toBeVisible();
  await expect(page.getByText(/chat with 360 ai/i)).toBeVisible();
  await expect(page.getByText(/find services near you/i)).toBeVisible();
  await expect(page.getByText(/explore the markets/i)).toBeVisible();
});
