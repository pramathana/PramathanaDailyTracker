// Menyajikan folder proyek ini dan membuka browser yang memakai kartu grafis.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

export const di = path.dirname(fileURLToPath(import.meta.url));
const akar = path.join(di, "..");
const { chromium } = createRequire(path.join(akar, "daily-tracker/package.json"))("@playwright/test");
const JENIS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".woff2": "font/woff2" };

export async function mulai({ rakit = true } = {}) {
  if (rakit) await build({ entryPoints: [path.join(di, "src/adegan.js")], bundle: true, format: "esm", outfile: path.join(di, "dist/adegan.js"), logLevel: "warning" });
  const server = http.createServer((q, r) => {
    const p = path.normalize(path.join(akar, decodeURIComponent(q.url.split("?")[0])));
    if (!p.startsWith(akar) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": JENIS[path.extname(p)] ?? "application/octet-stream" });
    r.end(fs.readFileSync(p));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  return { browser, url: `http://127.0.0.1:${server.address().port}/gambar-iklan/`, tutup: async () => { await browser.close(); server.close(); } };
}
