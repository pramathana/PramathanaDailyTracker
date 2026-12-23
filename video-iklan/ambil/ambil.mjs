// Mengambil gambar halaman Hari ini untuk adegan 3. Jalankan: node ambil/ambil.mjs <folder build>
// Build aplikasinya harus tanpa NEXT_PUBLIC_BASE_PATH.
import fs from "node:fs";
import path from "node:path";
import { here, kotak, layar, mulai, tanpaKaca } from "./alat.mjs";
import { data } from "./data.mjs";

const alat = await mulai(process.argv[2]);
const page = await alat.buka("/today/", data);
await page.screenshot({ path: layar("hari-ini-hp.png") });

// posisi angka dan batu di layar HP, supaya di video keduanya bisa "keluar" dari HP tepat dari tempatnya
const at = (sel) => kotak(page.locator(sel));
const hero = { angka: await at('[aria-labelledby="hari"] [role=progressbar] p'), batu: await at('[aria-labelledby="hari"] svg') };

// layar yang sama tanpa angka dan batu, dipakai begitu keduanya sudah keluar
const hide = await page.addStyleTag({ content: '[aria-labelledby="hari"] [role=progressbar],[aria-labelledby="hari"] svg{visibility:hidden}' });
await page.screenshot({ path: layar("hari-ini-hp-kosong.png") });
await hide.evaluate((el) => el.remove());

const card = page.locator("section.glass", { hasText: "Jadwal Rabu" });
await tanpaKaca(page);
const info = { hero, score: [], card: [], rows: [] };
for (let n = 0; n <= 3; n++) {
  if (n) await card.getByRole("checkbox").nth(n - 1).check();
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(500);
  await card.scrollIntoViewIfNeeded();
  await card.screenshot({ path: layar(`jadwal-${n}.png`), omitBackground: true });
  const box = await card.boundingBox();
  const rel = (b) => ({ x: b.x - box.x, y: b.y - box.y, w: b.width, h: b.height });
  info.card.push({ w: box.width, h: box.height });
  info.rows.push(await Promise.all((await card.locator("li").all()).map(async (li) => ({ title: await li.getByRole("checkbox").getAttribute("aria-label"), row: rel(await li.boundingBox()), tick: rel(await li.getByRole("checkbox").boundingBox()) }))));
  info.score.push({ skor: await page.getByRole("progressbar", { name: "Skor hari ini" }).getAttribute("aria-valuenow"), rinci: (await page.locator('[aria-labelledby="hari"] ul').innerText()).replace(/\s+/g, " ") });
}
fs.writeFileSync(path.join(here, "ukuran.json"), JSON.stringify(info, null, 1));
console.log(JSON.stringify(info.score), JSON.stringify(info.card));
console.log(JSON.stringify(hero));
await alat.tutup();
