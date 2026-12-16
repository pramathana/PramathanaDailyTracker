import { test, expect } from "@playwright/test";
import { signUp } from "./helpers";

test("tujuan di area Health 50% muncul di roda; hapus area tidak menghapus tujuan", async ({ page }) => {
  await signUp(page);
  await page.goto("/goals");
  await page.getByLabel("Tujuan baru").fill("Lari 10K");
  await page.getByLabel("Area").selectOption({ label: "Health" });
  await page.getByRole("button", { name: "Tambah tujuan" }).click();
  const prog = page.getByLabel("Progres Lari 10K", { exact: true });
  await prog.fill("50");
  await prog.blur();
  await page.waitForLoadState("networkidle");

  await page.goto("/balance");
  await expect(page.getByRole("img", { name: /Health 50%/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /Mind 0%/ })).toBeVisible();

  await page.getByRole("button", { name: "Hapus Health" }).click();
  await page.waitForLoadState("networkidle");
  await page.goto("/goals");
  await expect(page.getByRole("heading", { name: "Lari 10K" })).toBeVisible();
});
