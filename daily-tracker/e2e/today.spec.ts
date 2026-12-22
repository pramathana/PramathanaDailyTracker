import { test, expect, type Page } from "@playwright/test";
import { seedFilled } from "./seed";

const score = (page: Page) => page.getByRole("progressbar", { name: "Skor hari ini" });
const add = async (page: Page, title: string) => {
  const open = page.getByRole("button", { name: "Tulis tugas baru" });
  if (await open.isVisible()) await open.click();
  await page.getByLabel("Tugas baru").fill(title);
  await page.getByRole("button", { name: "Tambah tugas" }).click();
  await expect(page.getByRole("checkbox", { name: title })).toBeVisible();
};
const menu = async (page: Page, name: string, item: string) => {
  await page.getByRole("button", { name: `Menu ${name}` }).click();
  await page.getByRole("button", { name: item, exact: true }).click();
};

test("tambah, centang, skor naik, bertahan setelah reload, hapus lalu urungkan", async ({ page }) => {
  await page.goto("/today");
  await expect(page.getByText(/Belum ada tugas/)).toBeVisible();
  await add(page, "Olahraga");
  await add(page, "Baca");
  await page.getByRole("checkbox", { name: "Olahraga" }).check();
  await expect(score(page)).toHaveAttribute("aria-valuenow", "50");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Olahraga" })).toBeChecked();
  await menu(page, "Baca", "Hapus");
  await expect(score(page)).toHaveAttribute("aria-valuenow", "100");
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect(score(page)).toHaveAttribute("aria-valuenow", "50");
});

test("strip pekan: tunda ke besok, lalu temukan lewat panah keyboard", async ({ page }) => {
  await page.goto("/today");
  await add(page, "Bayar listrik");
  await menu(page, "Bayar listrik", "Tunda sehari");
  await expect(page.getByRole("checkbox", { name: "Bayar listrik" })).toHaveCount(0);
  await page.locator('.day[aria-pressed="true"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("checkbox", { name: "Bayar listrik" })).toBeVisible();
  await expect(page.locator('.day[aria-pressed="true"]')).toBeFocused();
  await page.getByRole("button", { name: "Kembali ke hari ini" }).click();
  await expect(page.getByRole("checkbox", { name: "Bayar listrik" })).toHaveCount(0);
});

test("dua tab: perubahan di satu tab muncul di tab lain dan tidak saling menimpa", async ({ page, context }) => {
  await page.goto("/today");
  const lain = await context.newPage();
  await lain.goto("/today");
  await add(page, "Dari tab satu");
  await expect(lain.getByRole("checkbox", { name: "Dari tab satu" })).toBeVisible();
  await add(lain, "Dari tab dua");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Dari tab satu" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Dari tab dua" })).toBeVisible();
});

test("menu baris terakhir tidak tertutup kartu di bawahnya", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1400 });
  await seedFilled(page, "light");
  for (const [path, row] of [["/today", "Siapkan baju untuk besok"], ["/habits", "Tanpa minuman manis"], ["/goals", "Makan malam keluarga"], ["/calendar", "Siapkan baju untuk besok"]]) {
    await page.goto(path);
    await page.getByRole("button", { name: `Menu ${row}` }).click();
    const item = page.locator(".menu button").last();
    await item.scrollIntoViewIfNeeded();
    const onTop = await item.evaluate((el) => { const b = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)); });
    expect(onTop, path).toBe(true);
  }
});
