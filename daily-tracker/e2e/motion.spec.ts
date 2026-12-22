import { test, expect, type Page } from "@playwright/test";
import { seedFilled } from "./seed";

test.use({ contextOptions: { reducedMotion: "no-preference" } });
/** Animasi yang masih berjalan, kecuali riak air yang memang terus bernapas. */
const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity).length);
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const menu = async (page: Page, name: string, item: string) => {
  await page.getByRole("button", { name: `Menu ${name}` }).click();
  await page.getByRole("button", { name: item, exact: true }).click();
};

test("pindah halaman: penanda meluncur, kartu bergerak, lalu semuanya diam tanpa sisa dan tanpa gulir samping", async ({ page }) => {
  await seedFilled(page, "light");
  await page.goto("/today");
  const nav = page.getByTestId("top-nav");
  await expect.poll(() => running(page)).toBe(0);
  for (const name of ["Kalender", "Kebiasaan", "Jurnal", "Tujuan", "Keseimbangan", "Insight", "Hari ini"]) {
    // catat posisi penanda di setiap bingkai sejak ditekan
    await page.evaluate(() => {
      const w = window as unknown as { xs: number[]; over: number };
      w.xs = []; w.over = 0;
      const t0 = performance.now();
      const tick = () => {
        const b = document.querySelector('[data-testid="top-nav"] .hl')?.getBoundingClientRect();
        if (b) w.xs.push(Math.round(b.left));
        w.over = Math.max(w.over, document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (performance.now() - t0 < 1200) requestAnimationFrame(tick);
      };
      tick();
    });
    await nav.getByRole("link", { name }).click();
    await expect(nav.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    await expect.poll(() => page.evaluate(() => new Set((window as unknown as { xs: number[] }).xs).size), { message: `penanda ke ${name}` }).toBeGreaterThan(3);
    await expect.poll(() => running(page), { message: name }).toBe(0);
    expect(await page.evaluate(() => (window as unknown as { over: number }).over), name).toBeLessThanOrEqual(0);
  }
});

test("menekan tab dengan cepat berakhir di halaman terakhir", async ({ page }) => {
  await seedFilled(page, "light");
  await page.goto("/today");
  const nav = page.getByTestId("top-nav");
  for (const name of ["Kalender", "Insight", "Kebiasaan", "Tujuan", "Jurnal"]) await nav.getByRole("link", { name }).click({ noWaitAfter: true });
  await expect(page).toHaveURL(/\/journal/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Jurnal");
});

test("kartu di bawah layar tidak tertinggal tersembunyi saat digulir", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await seedFilled(page, "light");
  for (const path of ["/today", "/insights", "/settings"]) {
    await page.goto(path);
    await page.locator('main[aria-busy="false"]').waitFor();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 350) { await page.mouse.wheel(0, 350); await page.waitForTimeout(60); }
    await expect.poll(() => page.locator("[data-wait]").count(), { message: path }).toBe(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  }
});

test("hapus, urungkan, buka-tutup formulir, dan ganti hari tetap benar saat ditekan di tengah animasi", async ({ page }) => {
  await seedFilled(page, "light");
  await page.goto("/today");
  await menu(page, "Siapkan baju untuk besok", "Hapus");
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect(page.getByRole("checkbox", { name: "Siapkan baju untuk besok" })).toBeVisible();

  await page.getByRole("button", { name: "Tulis tugas baru" }).click();
  await page.getByRole("button", { name: "Tutup formulir" }).click();
  await page.getByRole("button", { name: "Tulis tugas baru" }).click();
  await page.getByLabel("Tugas baru").fill("Setelah animasi");
  await page.getByRole("button", { name: "Tambah tugas" }).click();
  await expect(page.getByRole("checkbox", { name: "Setelah animasi" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup formulir" }).click();
  await expect(page.getByLabel("Tugas baru", { exact: true })).toHaveCount(0);

  const progress = page.getByRole("progressbar", { name: "Skor hari ini" });
  await page.getByRole("checkbox", { name: "Setelah animasi" }).check();
  await expect.poll(async () => (await progress.innerText()).trim()).toBe(`${await progress.getAttribute("aria-valuenow")}%`);
});

test("tema menyebar dari tombolnya, menu HP menutup, dan 'kurangi gerakan' mematikan semuanya", async ({ page, browser }) => {
  await seedFilled(page, "light");
  await page.goto("/today");
  await page.getByRole("button", { name: /^Tema terang/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: /^Tema gelap/ })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  const pill = page.getByTestId("bottom-pill");
  await pill.getByRole("button", { name: "Lainnya" }).click();
  await pill.getByRole("button", { name: "Lainnya" }).click();
  await expect(pill.getByRole("link", { name: "Insight" })).toHaveCount(0);

  const calm = await browser.newContext({ reducedMotion: "reduce" });
  const quiet = await calm.newPage();
  await seedFilled(quiet, "light");
  await quiet.goto(new URL("/insights", page.url()).href);
  await quiet.locator('main[aria-busy="false"]').waitFor();
  expect(await quiet.evaluate(() => document.getAnimations().length + document.querySelectorAll("[data-wait]").length)).toBe(0);
  await calm.close();
});
