import { test, expect } from "@playwright/test";
import { signUp } from "./helpers";

test("tema gelap bertahan setelah reload", async ({ page }) => {
  await signUp(page);
  await page.goto("/settings");
  await page.getByLabel("Tema").selectOption("dark");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByText("Tersimpan")).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("/api/export tanpa login → 401; dengan login hanya data sendiri", async ({ page, request, browser }) => {
  const anon = await request.get("/api/export", { maxRedirects: 0 });
  expect(anon.status()).toBe(401);

  await signUp(page, "Eka");
  await page.goto("/today");
  await page.getByLabel("Tugas baru").fill("Rahasia Eka");
  await page.getByRole("button", { name: "Tambah" }).click();
  await expect(page.getByRole("checkbox", { name: "Rahasia Eka" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  const mine = await page.request.get("/api/export");
  expect(mine.status()).toBe(200);
  const body = await mine.json();
  expect(body.tasks.map((t: { title: string }) => t.title)).toEqual(["Rahasia Eka"]);
  expect(body.profiles).toHaveLength(1);

  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await signUp(p2, "Fajar");
  const other = await (await p2.request.get("/api/export")).json();
  expect(other.tasks).toEqual([]);
  await ctx2.close();
});

test("hapus akun menghapus data dan login ulang gagal", async ({ page }) => {
  const u = await signUp(page, "Gita");
  await page.goto("/settings");
  await page.getByLabel(/Ketik HAPUS/).fill("HAPUS");
  await page.getByRole("button", { name: "Hapus akun permanen" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email").fill(u.email);
  await page.getByLabel("Kata sandi").fill(u.password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.getByText("Email atau kata sandi salah.")).toBeVisible();
});
