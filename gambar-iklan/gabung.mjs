// node gabung.mjs <gambar 3D> <hasil.png> [skala: 1 = lebar 1080, 2 = lebar 2160] [format: 9x16 atau 4x5]
import path from "node:path";
import { mulai, di } from "./alat.mjs";
import { FORMAT } from "./src/setelan.js";
const [, , dasar, hasil, skala = "1", format = "9x16"] = process.argv;
const { browser, url, tutup } = await mulai({ rakit: false });
const p = await browser.newPage({ viewport: { width: 1080, height: 1080 * FORMAT[format].rasio }, deviceScaleFactor: +skala });
await p.goto(`${url}tulisan.html?f=${format}&d=${encodeURIComponent(dasar)}`);
await p.evaluate(() => Promise.all([document.getElementById("dasar").decode(), document.fonts.load("700 98px Outfit")]));
await p.screenshot({ path: path.join(di, hasil) });
console.log(JSON.stringify(await p.evaluate(() => Object.fromEntries(["h1", ".nama", ".ket", ".alamat"].map((s) => { const r = document.createRange(); const e = document.querySelector(s); r.selectNodeContents(e); const b = s === ".alamat" ? e.getBoundingClientRect() : r.getBoundingClientRect(); return [s, [b.left, b.top, b.right, b.bottom].map(Math.round)]; })))));
await tutup();
