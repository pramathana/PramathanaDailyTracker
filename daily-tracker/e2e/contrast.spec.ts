import { test, expect, type Page } from "@playwright/test";
import { seedFilled } from "./seed";

/**
 * axe tidak bisa menilai teks di atas kaca buram, jadi kontras diukur dari piksel yang benar-benar dirender:
 * teks dibuat transparan, latarnya difoto, lalu tiap warna teks dibandingkan dengan piksel terburuk di belakangnya.
 */
async function lowContrast(page: Page, path: string): Promise<string[]> {
  const bad: string[] = [];
  const { width, height } = page.viewportSize()!;
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < pageHeight; y += height - 100) {
    await page.evaluate((y) => scrollTo(0, y), y);
    const texts = await page.evaluate((footer) => {
      const out: { t: string; c: string; r: number[]; big: boolean }[] = [];
      const walk = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode as Text, el = n.parentElement!;
        if (!n.data.trim() || el.closest(".sr-only,option,.tip,:disabled")) continue;
        const g = document.createRange();
        g.selectNodeContents(n);
        const b = g.getBoundingClientRect();
        if (b.width < 2 || b.top < 0 || b.bottom > innerHeight - footer) continue;
        const box = el.closest(".truncate")?.getBoundingClientRect() ?? b; // teks terpotong: hanya bagian yang terlihat
        const s = getComputedStyle(el), px = parseFloat(s.fontSize);
        out.push({ t: n.data.trim().slice(0, 30), c: s.color, r: [b.left, b.top, Math.min(b.right, box.right), b.bottom], big: px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) });
      }
      return out;
    }, width < 1024 ? 90 : 0);
    const hide = await page.addStyleTag({ content: "main *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}.strike{background:none!important}*{transition:none!important;animation-play-state:paused!important}" });
    const png = (await page.screenshot()).toString("base64");
    await hide.evaluate((e) => (e as HTMLElement).remove());
    bad.push(...await page.evaluate(async ({ png, texts, path }) => {
      const im = new Image();
      im.src = "data:image/png;base64," + png;
      await im.decode();
      const cv = Object.assign(document.createElement("canvas"), { width: im.width, height: im.height });
      const x = cv.getContext("2d", { willReadFrequently: true })!;
      x.drawImage(im, 0, 0);
      const lum = (c: number[]) => {
        const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return texts.flatMap((i) => {
        const text = lum(i.c.match(/[\d.]+/g)!.map(Number).slice(0, 3));
        const [l, t, r, b] = i.r.map(Math.round);
        const px = x.getImageData(Math.max(0, l), t, Math.max(1, r - l), Math.max(1, b - t)).data;
        let worst = 99;
        for (let k = 0; k < px.length; k += 28) {
          const bg = lum([px[k], px[k + 1], px[k + 2]]);
          worst = Math.min(worst, (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05));
        }
        return worst < (i.big ? 3 : 4.5) ? [`${path} "${i.t}" ${worst.toFixed(2)}`] : [];
      });
    }, { png, texts, path }));
  }
  return bad;
}

test.describe.configure({ mode: "parallel" });
for (const theme of ["light", "dark"] as const) {
  for (const [w, h] of [[1440, 900], [375, 812]] as const) {
    test(`kontras teks di atas kaca: ${theme} ${w}px`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: w, height: h });
      await seedFilled(page, theme);
      const bad: string[] = [];
      for (const path of ["/today", "/calendar", "/habits", "/journal", "/goals", "/balance", "/insights", "/settings", "/privacy"]) {
        await page.goto(path);
        await page.locator('main:not([aria-busy="true"])').waitFor();
        await page.waitForTimeout(1300); // batu selesai terisi
        bad.push(...await lowContrast(page, path));
      }
      expect([...new Set(bad)]).toEqual([]);
    });
  }
}
