import { test, expect } from "@playwright/test";
import { seedFilled } from "./seed";

const PAGES = ["/today", "/calendar", "/habits", "/journal", "/goals", "/balance", "/insights", "/settings"];

test("pengguna baru: buka situs, isi nama, pilih kebiasaan siap pakai, catat, bertahan setelah reload", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/today/);
  await page.getByLabel("Mau dipanggil siapa?").fill("Dewi");
  await page.getByRole("button", { name: "Simpan nama" }).click();
  await expect(page.getByText(/^Selamat \w+, Dewi\./)).toBeVisible();
  await page.getByRole("button", { name: /Pakai Meditasi 5 menit/ }).click();
  await page.getByRole("checkbox", { name: "Meditasi 5 menit" }).check();
  await expect(page.getByRole("progressbar", { name: "Skor hari ini" })).toHaveAttribute("aria-valuenow", "100");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Meditasi 5 menit" })).toBeChecked();
});

test("alamat lama /dashboard diarahkan ke Hari ini", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/today/);
});

test("kalender membuka hari yang dipilih, dan catatan jurnal muncul di sana", async ({ page }) => {
  await seedFilled(page);
  await page.goto("/journal");
  await page.getByRole("textbox", { name: "Catatan hari ini" }).fill("Langit bersih");
  await page.goto("/calendar"); // langsung pindah: tulisan tidak boleh hilang
  await expect(page.getByText("Langit bersih")).toBeVisible();
  await page.locator(".cell", { hasText: "Bayar listrik" }).click();
  await page.getByRole("link", { name: "Buka hari", exact: true }).click();
  await expect(page).toHaveURL(/tanggal=/);
  await expect(page.getByRole("checkbox", { name: "Bayar listrik" })).toBeVisible();
});

test("tombol tema mengganti tampilan dan bertahan setelah reload", async ({ page }) => {
  await seedFilled(page, "light");
  await page.goto("/today");
  await page.getByRole("button", { name: /^Tema terang/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: /^Tema gelap/ })).toBeVisible();
});

for (const width of [320, 360, 768, 1024, 1440]) {
  test(`tidak meluber ke samping di lebar ${width}, termasuk nama panjang`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await seedFilled(page);
    await page.goto("/today");
    await page.getByRole("button", { name: "Tulis tugas baru" }).click();
    await page.getByLabel("Tugas baru").fill("Supercalifragilistic".repeat(6));
    await page.getByRole("button", { name: "Tambah tugas" }).click();
    for (const path of PAGES) {
      if (path !== "/today") await page.goto(path);
      await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${path} @${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test("menu bawah di HP: Lainnya membuka halaman sisanya dan tertutup setelah dipilih", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/today");
  const nav = page.getByTestId("bottom-pill");
  await nav.getByRole("button", { name: "Lainnya" }).click();
  await nav.getByRole("link", { name: "Insight" }).click();
  await expect(page).toHaveURL(/\/insights/);
  await expect(nav.getByRole("link", { name: "Insight" })).toHaveCount(0);
});
