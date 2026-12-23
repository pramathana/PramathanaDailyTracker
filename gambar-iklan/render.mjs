// node render.mjs <berkas.png> [lebar] [sampel] [format: 9x16 atau 4x5]
import path from "node:path";
import { mulai, di } from "./alat.mjs";
import { FORMAT } from "./src/setelan.js";
const [, , keluar = "out/3d.png", lebar = "540", sampel = "24", format = "9x16"] = process.argv;
const w = +lebar, h = Math.round(w * FORMAT[format].rasio);
const { browser, url, tutup } = await mulai();
const p = await browser.newPage({ viewport: { width: w, height: h } });
p.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 600)));
p.on("pageerror", (e) => console.log("galat", e.message));
await p.goto(url + "adegan.html");
await p.waitForFunction(() => window.siapkan);
console.log("kartu grafis:", await p.evaluate(async () => { const a = await navigator.gpu?.requestAdapter(); return a ? `${a.info.vendor} ${a.info.architecture}` : "tidak ada WebGPU"; }));
await p.evaluate(([w, h, f]) => window.siapkan(w, h, f), [w, h, format]);
const lapor = setInterval(async () => console.log(JSON.stringify(await p.evaluate(() => window.kemajuan).catch(() => null))), 15000);
try {
  console.log("detik:", await p.evaluate((n) => window.render(n), +sampel));
  await p.locator("canvas").screenshot({ path: path.join(di, keluar) });
} finally { clearInterval(lapor); await tutup(); }
