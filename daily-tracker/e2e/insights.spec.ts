import { test, expect } from "@playwright/test";
import { signUp } from "./helpers";

test("insights untuk pengguna baru tampil tanpa galat", async ({ page }) => {
  await signUp(page);
  await page.goto("/insights");
  await expect(page.getByRole("heading", { name: "Insight" })).toBeVisible();
  await expect(page.getByText(/Semua aman/)).toBeVisible();
  await expect(page.getByRole("img", { name: /7 hari terakhir: rata-rata 0%/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /30 hari terakhir/ })).toBeVisible();
});
