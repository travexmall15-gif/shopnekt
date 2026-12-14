import { test, expect } from "@playwright/test";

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
