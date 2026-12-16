import { test, expect } from "@playwright/test";
import { signUp } from "./helpers";

test("tanpa login /today diarahkan ke /login", async ({ page }) => {
  await page.goto("/today");
  await expect(page).toHaveURL(/\/login/);
});

test("daftar → sapaan → keluar", async ({ page }) => {
  await signUp(page, "Dewi");
  await expect(page.getByRole("heading", { name: /Selamat (pagi|siang|sore|malam), Dewi/ })).toBeVisible();
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("kata sandi salah menampilkan galat", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("nobody@test.local");
  await page.getByLabel("Kata sandi").fill("salahsalah");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.getByText("Email atau kata sandi salah.")).toBeVisible();
});

test("mobile: BottomPill; desktop: Sidebar", async ({ page }) => {
  await signUp(page);
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByTestId("bottom-pill")).toBeVisible();
  await expect(page.getByTestId("sidebar")).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByTestId("sidebar")).toBeVisible();
  await expect(page.getByTestId("bottom-pill")).toBeHidden();
});
