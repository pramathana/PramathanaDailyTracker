import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

export const here = path.dirname(fileURLToPath(import.meta.url));
export const layar = (nama) => path.join(here, "../public/layar", nama);
const { chromium } = createRequire(path.join(here, "../../daily-tracker/package.json"))("@playwright/test");
export const PORT = 4210;
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

/** Menyajikan build aplikasi dan membuka browser yang tidak bisa menghubungi internet. */
export async function mulai(folder) {
  const root = path.resolve(folder);
  const server = http.createServer((q, r) => {
    let p = path.join(root, decodeURIComponent(q.url.split("?")[0]));
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
    if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPE[path.extname(p)] ?? "application/octet-stream" });
    r.end(fs.readFileSync(p));
  });
  await new Promise((ok, no) => server.once("error", no).listen(PORT, ok));
  const browser = await chromium.launch();
  return {
    /** Halaman dengan data contoh. Jam terkunci, bawaannya Rabu 16 Desember 2026 pukul 09.00 WIB. */
    async buka(alamat, data, { w = 390, h = 844, gelap = false, skala = 3, simpan = {}, jam = "2026-12-16T09:00:00+07:00" } = {}) {
      const tema = gelap ? "dark" : "light";
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, deviceScaleFactor: skala, reducedMotion: "reduce", colorScheme: tema,
        serviceWorkers: "block", locale: "id-ID", timezoneId: "Asia/Jakarta", isMobile: w < 700, hasTouch: w < 700,
      });
      await ctx.route((u) => u.hostname !== "localhost", (r) => r.abort());
      const page = await ctx.newPage();
      await page.clock.setFixedTime(new Date(jam));
      const isi = { "dt-theme": tema, "dt-perf": "full", "dt-data": JSON.stringify({ ...data, profile: { ...data.profile, theme: tema } }), ...simpan };
      await page.addInitScript((e) => { if (!localStorage.getItem("dt-data")) for (const [k, v] of Object.entries(e)) localStorage.setItem(k, v); }, isi);
      await page.goto(`http://localhost:${PORT}${alamat}`);
      await page.locator('main[aria-busy="false"]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      return page;
    },
    async tutup() { await browser.close(); server.close(); },
  };
}

/** Menyisakan isi kartu saja; kacanya digambar di video. */
export const tanpaKaca = (page) => page.addStyleTag({ content: "html,body{background:transparent!important}.sea,nav,.notices{display:none!important}.glass,.sheet{background:transparent!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important}" });
export const kotak = async (l, asal) => { const b = await l.boundingBox(), o = asal ? await asal.boundingBox() : { x: 0, y: 0 }; return { x: b.x - o.x, y: b.y - o.y, w: b.width, h: b.height }; };
