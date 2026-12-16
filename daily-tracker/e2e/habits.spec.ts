import { test, expect } from "@playwright/test";
import { signUp } from "./helpers";

test("buat habit hitungan, tambah, kurangi tak negatif, bertahan setelah reload, skor Today ikut", async ({ page }) => {
  await signUp(page);
  await page.goto("/habits");
  await page.getByLabel("Kebiasaan baru").fill("Minum air");
  await page.getByLabel("Jenis").selectOption("counter");
  await page.getByLabel("Target").fill("2");
  await page.getByRole("button", { name: "Tambah kebiasaan" }).click();
  await expect(page.getByText("0 / 2")).toBeVisible();

  await page.getByRole("button", { name: "Kurangi Minum air" }).click();
  await expect(page.getByText("0 / 2")).toBeVisible();
  await page.getByRole("button", { name: "Tambah Minum air" }).click();
  await expect(page.getByText("1 / 2")).toBeVisible();
  await page.getByRole("button", { name: "Tambah Minum air" }).click();
  await expect(page.getByText("Selesai")).toBeVisible();

  await page.waitForLoadState("networkidle");
  await page.reload();
  await expect(page.getByText("2 / 2")).toBeVisible();
  await expect(page.getByText("🔥 1 hari")).toBeVisible();

  await page.goto("/today");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

  await page.goto("/habits");
  await page.getByRole("button", { name: "Hapus Minum air" }).click();
  await expect(page.getByText(/Belum ada kebiasaan/)).toBeVisible();
});
