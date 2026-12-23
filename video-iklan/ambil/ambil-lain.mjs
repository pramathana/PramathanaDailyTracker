// Mengambil gambar halaman lain untuk adegan 4–9. Jalankan: node ambil/ambil-lain.mjs <folder build>
// Tiap kartu diambil dua kali: "kosong" (bagian yang akan digerakkan disembunyikan) dan "isi".
import fs from "node:fs";
import path from "node:path";
import { here, kotak, layar, mulai, tanpaKaca } from "./alat.mjs";
import { penuh } from "./data.mjs";

const alat = await mulai(process.argv[2]);
const u = {};
const foto = (l, nama) => l.screenshot({ path: layar(`${nama}.png`), omitBackground: true });
/** Mengambil `kartu` tanpa lalu dengan bagian yang cocok dengan `sembunyi`. */
async function dua(page, kartu, nama, sembunyi) {
  await tanpaKaca(page);
  await kartu.scrollIntoViewIfNeeded();
  const b = await kartu.boundingBox();
  u[nama] = { w: b.width, h: b.height };
  await foto(kartu, `${nama}-isi`);
  const gaya = await page.addStyleTag({ content: `${sembunyi}{visibility:hidden!important}` });
  await foto(kartu, `${nama}-kosong`);
  await gaya.evaluate((e) => e.remove());
}
const semua = async (l, asal) => Promise.all((await l.all()).map((x) => kotak(x, asal)));

const tugas = {
  async pekan() {
    const p = await alat.buka("/habits/", penuh({ pekanPenuh: true }), { w: 470, jam: "2026-12-20T20:00:00+07:00" });
    await p.getByRole("radio", { name: "Pekan" }).check({ force: true });
    await p.addStyleTag({ content: "table{min-width:0!important}tr>:nth-child(n+9){display:none}" }); // di HP dua kolom ini memang di luar layar
    await p.waitForTimeout(300);
    const k = p.locator("section.glass", { hasText: "Catatan pekan" });
    await dua(p, k, "pekan", ".day-dot[aria-pressed=true]");
    u.pekan.titik = (await Promise.all((await k.locator(".day-dot").all()).map(async (d) => ({ ...(await kotak(d, k)), nyala: (await d.getAttribute("aria-pressed")) === "true" }))));
  },
  async air() {
    const p = await alat.buka("/today/", penuh({ air: 3 }));
    await tanpaKaca(p);
    const k = p.locator("section.glass", { hasText: "Pelacak" }).locator("div.space-y-5 > div").first();
    for (let n = 3; n <= 8; n++) {
      if (n > 3) await p.getByRole("button", { name: "Tambah Minum air" }).click();
      await p.evaluate(() => document.activeElement?.blur?.());
      await p.waitForTimeout(350);
      await foto(k, `air-${n}`);
    }
    u.air = { ...(await kotak(k)), unit: await semua(k.locator(".unit"), k) };
  },
  async kalender() {
    const p = await alat.buka("/calendar/", penuh());
    const k = p.locator("section.glass", { has: p.locator(".cell") });
    await dua(p, k, "kalender", ".cell");
    u.kalender.sel = await semua(k.locator(".cell"), k);
  },
  async jurnal() {
    const p = await alat.buka("/journal/", penuh({ jurnal: true }));
    await tanpaKaca(p);
    const k = p.locator("article.sheet"), t = p.getByLabel("Catatan hari ini");
    const gaya = await p.addStyleTag({ content: "textarea::placeholder{color:transparent!important}textarea{caret-color:transparent!important;outline:none!important}" });
    const b = await k.boundingBox();
    u.jurnal = { w: b.width, h: 470, teks: await kotak(t, k), tulisan: "Pulang tepat waktu, hujan reda." };
    u.jurnal.teks.h = 70;
    await p.screenshot({ path: layar("jurnal.png"), omitBackground: true, clip: { x: b.x, y: b.y, width: b.width, height: 470 } });
    const a = u.jurnal.teks, clip = { x: b.x + a.x, y: b.y + a.y, width: a.w, height: a.h };
    for (let n = 1; n <= u.jurnal.tulisan.length; n++) {
      await t.fill(u.jurnal.tulisan.slice(0, n));
      await p.screenshot({ path: layar(`ketik-${n}.png`), omitBackground: true, clip });
    }
    await gaya.evaluate((e) => e.remove());
  },
  async tujuan() {
    const p = await alat.buka("/goals/", penuh());
    const k = p.locator("section.glass", { hasText: "Kemajuan semua tujuan" });
    u.tujuanNilai = parseInt(await k.locator("p.display").innerText());
    await dua(p, k, "tujuan", "p.display,.draw > *");
    u.tujuan.angka = await kotak(k.locator("p.display"), k);
    u.tujuan.batang = await kotak(k.locator(".draw").first(), k);
    u.tujuan.nilai = u.tujuanNilai; delete u.tujuanNilai;
  },
  async roda() {
    const p = await alat.buka("/balance/", penuh({ semuaArea: true }));
    const warna = await p.locator("section.glass path.wedge").evaluateAll((l) => l.map((e) => getComputedStyle(e).fill));
    const teks = await p.locator("section.glass ul li").allInnerTexts();
    u.roda = teks.map((t, i) => { const [nama, nilai] = t.split("\n"); return { nama, nilai: parseInt(nilai), warna: warna[i] }; });
  },
  async tren() {
    const p = await alat.buka("/insights/", penuh({ beres: true }));
    const k = p.locator("section.glass", { hasText: "30 hari terakhir" }).first();
    await dua(p, k, "tren", "svg.draw path");
    u.tren.grafik = await kotak(k.locator("svg.draw"), k);
    const r = p.locator("section.glass", { hasText: "Keberhasilan tiap kebiasaan" });
    const b = await r.boundingBox();
    u.rasio = { w: b.width, h: b.height, batang: await semua(r.locator(".grow"), r), jalur: await semua(r.locator("li > div:last-child"), r) };
    await foto(r, "rasio-isi");
    await p.addStyleTag({ content: ".grow{visibility:hidden!important}" });
    await foto(r, "rasio-kosong");
  },
  async tema() {
    for (const gelap of [false, true]) {
      const p = await alat.buka("/today/", penuh({ beres: true }), { gelap });
      if (!gelap) u.tema = await kotak(p.getByRole("button", { name: /^Tema/ }));
      await p.screenshot({ path: layar(`tema-${gelap ? "gelap" : "terang"}.png`) });
    }
  },
  async sinkron() {
    // pengingat "hanya ada di browser ini" ditunda, karena adegan ini justru tentang sinkron
    const simpan = { "dt-backup-later": String(Date.parse("2026-12-16T08:00:00+07:00")) };
    for (const [nama, o] of [["hp", { w: 320, h: 600, skala: 4 }], ["laptop", { w: 800, h: 500, skala: 3 }]]) {
      const p = await alat.buka("/today/", penuh(), { ...o, simpan });
      if (nama === "laptop") await p.addStyleTag({ content: "nav{display:none!important}" }); // menu bawah hanya ada di layar sempit
      const k = p.locator("section.glass", { hasText: "Jadwal Rabu" });
      await k.evaluate((e, atas) => scrollTo(0, e.getBoundingClientRect().top + scrollY - atas), nama === "hp" ? 64 : 40);
      await p.waitForTimeout(300);
      await p.screenshot({ path: layar(`sinkron-${nama}-0.png`) });
      u[`sinkron-${nama}`] = { kartu: await kotak(k), centang: await kotak(k.getByRole("checkbox").first()) };
      await k.getByRole("checkbox").first().check();
      await p.evaluate(() => document.activeElement?.blur?.());
      await p.mouse.move(0, 0);
      await p.waitForTimeout(500);
      await p.screenshot({ path: layar(`sinkron-${nama}-1.png`) });
    }
  },
};
await Promise.all(Object.entries(tugas).map(async ([n, f]) => { try { await f(); } catch (e) { console.error(n, e.message.split("\n").slice(0, 4).join(" | ")); process.exitCode = 1; } }));
fs.writeFileSync(path.join(here, "ukuran-lain.json"), JSON.stringify(u));
for (const [k, v] of Object.entries(u)) console.log(k, JSON.stringify(v).slice(0, 260));
await alat.tutup();
