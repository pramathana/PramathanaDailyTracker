import { test, expect } from "@playwright/test";

test("buat kebiasaan hitungan, catat, rangkaian dan skor ikut, hapus", async ({ page }) => {
  await page.goto("/habits");
  await page.getByRole("button", { name: "Buat kebiasaan sendiri" }).click();
  await page.getByLabel("Kebiasaan baru").fill("Minum air");
  await page.locator(".seg", { hasText: "Hitungan" }).click();
  await page.getByLabel("Target sehari").fill("2");
  await page.getByRole("button", { name: "Tambah kebiasaan", exact: true }).click();
  await expect(page.getByRole("button", { name: "Kurangi Minum air" })).toBeDisabled();
  await page.getByRole("button", { name: "Tambah Minum air" }).click();
  await page.getByRole("button", { name: "Tambah Minum air" }).click();
  await expect(page.getByRole("checkbox", { name: "Minum air" })).toBeChecked();
  await page.reload();
  await expect(page.getByText("2/2")).toBeVisible();
  await page.locator(".pill", { hasText: "Pekan" }).click();
  await expect(page.getByRole("cell", { name: "1 hari" })).toBeVisible();
  await page.goto("/today");
  await expect(page.getByRole("progressbar", { name: "Skor hari ini" })).toHaveAttribute("aria-valuenow", "100");
  await page.goto("/habits");
  await page.getByRole("button", { name: "Menu Minum air" }).click();
  await page.getByRole("button", { name: "Hapus", exact: true }).click();
  await expect(page.getByRole("button", { name: "Urungkan" })).toBeVisible();
});
