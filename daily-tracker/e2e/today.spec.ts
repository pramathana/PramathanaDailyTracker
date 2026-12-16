import { test, expect } from "@playwright/test";
import { signUp } from "./helpers";

test("tambah, centang, skor naik, bertahan setelah reload", async ({ page }) => {
  await signUp(page);
  await expect(page.getByText(/Belum ada tugas/)).toBeVisible();
  await page.getByLabel("Tugas baru").fill("Olahraga");
  await page.getByRole("button", { name: "Tambah" }).click();
  await expect(page.getByRole("heading", { name: "Pagi" })).toBeVisible();
  await page.getByLabel("Tugas baru").fill("Baca");
  await page.getByRole("button", { name: "Tambah" }).click();
  await expect(page.getByRole("checkbox", { name: "Baca" })).toBeVisible();

  await page.getByRole("checkbox", { name: "Olahraga" }).check();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Olahraga" })).toBeChecked();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");

  await page.getByRole("button", { name: "Hapus Baca" }).click();
  await expect(page.getByRole("checkbox", { name: "Baca" })).toHaveCount(0);
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
});
