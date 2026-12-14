import { test, expect, devices } from "@playwright/test";

test.describe("ShopNekt smoke — desktop", () => {
  test("home page renders with key landmark structure", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/ShopNekt/);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText(/shopnekt/i).first()).toBeVisible();
  });

  test("login page renders and exposes email + password", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  test("signup page renders with terms checkbox", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByText(/create your account/i)).toBeVisible();
    await expect(page.getByRole("checkbox")).toBeVisible();
  });

  test("404 page renders for unknown route", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await expect(page.getByText(/page not found/i)).toBeVisible();
  });
});

test.describe("ShopNekt smoke — mobile", () => {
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
});
