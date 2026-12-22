import { test, expect } from "@playwright/test";

test("tujuan di area Kesehatan 50% muncul di roda; hapus area tidak menghapus tujuan", async ({ page }) => {
  await page.goto("/goals");
  await page.getByLabel("Tujuan baru").fill("Lari 10K");
  await page.locator(".chip", { hasText: "Kesehatan" }).click();
  await page.getByRole("button", { name: "Tambah tujuan" }).click();
  const progress = page.getByLabel("Progres Lari 10K", { exact: true });
  await progress.fill("50");
  await progress.blur();

  await page.goto("/balance");
  await expect(page.getByRole("img", { name: /Kesehatan 50%/ })).toBeVisible();
  await expect(page.getByText("Belum ada tujuan atau kebiasaan").first()).toBeVisible();
  await page.getByRole("button", { name: "Hapus Kesehatan" }).click();
  await page.goto("/goals");
  await expect(page.getByRole("heading", { name: "Lari 10K" })).toBeVisible();
});
