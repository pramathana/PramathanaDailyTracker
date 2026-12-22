import { test, expect } from "@playwright/test";

test("insights untuk pengguna baru tampil tanpa galat", async ({ page }) => {
  await page.goto("/insights");
  await expect(page.getByRole("heading", { name: "Insight" })).toBeVisible();
  await expect(page.getByText(/Semua aman/)).toBeVisible();
  await expect(page.getByRole("img", { name: /7 hari terakhir: belum ada data/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /30 hari terakhir/ })).toBeVisible();
});
