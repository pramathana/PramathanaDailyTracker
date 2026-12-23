// Data contoh untuk video. Semua orang dan catatan di sini rekaan. "Hari ini" = Rabu, 16 Desember 2026.
const TODAY = "2026-12-16";
const at = { updatedAt: 1 };
const areas = [["Kesehatan", "#1787c4"], ["Pikiran", "#d0692f"], ["Kerja", "#a95fd0"], ["Keluarga", "#d9557a"]]
  .map(([name, color], position) => ({ id: `a${position}`, name, color, position, renamed: true, ...at }));
const habit = (id, name, kind, target, areaId) => ({ id, name, kind, target, cadence: "daily", perWeek: 7, areaId, startDate: "2026-10-17", archived: false, ...at });
const habits = [habit("h0", "Jalan kaki 20 menit", "check", 1, "a0"), habit("h1", "Minum air putih", "counter", 8, "a0")];
const log = (habitId, date, value) => ({ id: `${habitId}|${date}`, habitId, date, value, ...at });
const back = (n) => new Date(Date.parse(TODAY) - n * 864e5).toISOString().slice(0, 10);
const logs = [];
for (let n = 0; n <= 40; n++) { if (n < 6 || n % 5) logs.push(log("h0", back(n), 1)); if (n < 4 || n % 4) logs.push(log("h1", back(n), 8)); }
const task = (id, title, time, slot, areaId) => ({ id, title, time, slot, areaId, date: TODAY, done: false, weight: 1, ...at });
// lima hal berbobot sama: 2 sudah selesai (kebiasaan, pelacak), lalu tiga centang membawa skor 40 → 60 → 80 → 100
const tasks = [
  task("t0", "Kirim laporan", "09:00", "morning", "a2"),
  task("t1", "Telepon Ibu", "13:00", "afternoon", "a3"),
  task("t2", "Baca 10 halaman", null, "evening", "a1"),
];
export const data = { version: 1, profile: { displayName: "Dewi", tz: "Asia/Jakarta", theme: "light", perfMode: "full", ...at }, areas, tasks, habits, logs, goals: [], checkins: [], tombstones: [] };

// ── Data yang lebih penuh untuk halaman lain ──────────────────────────────
const luas = [["Kesehatan", "#1787c4"], ["Pikiran", "#d0692f"], ["Keuangan", "#129a86"], ["Kerja", "#a95fd0"], ["Teman", "#a08a1a"], ["Keluarga", "#d9557a"]]
  .map(([name, color], position) => ({ id: `a${position}`, name, color, position, renamed: true, ...at }));
const K = [["k0", "Minum air", "counter", 8, "a0"], ["k1", "Jalan kaki", "check", 1, "a0"], ["k2", "Baca buku", "check", 1, "a1"], ["k3", "Tidur cepat", "check", 1, "a4"], ["k4", "Catat belanja", "check", 1, "a2"]]
  .map((h) => habit(...h));
/** Makin dekat ke hari ini makin sering selesai, supaya grafik 30 harinya bercerita. */
const NAIK = [5, 5, 5, 4, 5, 5, 4, 5, 4, 4, 5, 4, 4, 3, 4, 4, 3, 4, 3, 3, 4, 3, 2, 3, 3, 2, 3, 2, 2, 1, 2];
const catatan = (pekanPenuh) => {
  const out = [];
  for (let n = pekanPenuh ? -4 : 0; n <= 60; n++) K.forEach((h, i) => {
    const jumlah = n < 0 ? 5 : NAIK[n] ?? 2;
    if ((i + n + 60) % 5 < jumlah) out.push(log(h.id, back(n), h.target));
  });
  // tiga lubang di tabel pekan: hidup nyata, bukan etalase
  return pekanPenuh ? out.filter((l) => !["k3|2026-12-18", "k4|2026-12-15", "k2|2026-12-19"].includes(l.id)) : out;
};
const T = [
  ["Rapat tim", "10:00", "morning", "a3", 0, false], ["Telepon Ibu", "13:00", "afternoon", "a5", 0, false], ["Baca 10 halaman", null, "evening", "a1", 0, false],
  ["Bayar listrik", null, "morning", "a2", 1, true], ["Olahraga pagi", "06:30", "morning", "a0", 1, true], ["Belanja mingguan", "16:00", "afternoon", "a2", 3, true],
  ["Makan bareng teman", "19:00", "evening", "a4", 4, true], ["Kirim laporan", "09:00", "morning", "a3", 5, true], ["Cek gigi", "11:00", "afternoon", "a0", 7, true], ["Servis motor", null, "morning", "a2", 9, true],
  ["Rapikan kamar", null, "evening", "a5", 11, true], ["Lari 5 km", "06:00", "morning", "a0", 12, true], ["Tulis proposal", "14:00", "afternoon", "a3", 14, true],
  ["Ulang tahun Ayah", "18:00", "evening", "a5", -2, false], ["Presentasi akhir", "10:00", "morning", "a3", -5, false], ["Beli kado", null, "afternoon", "a4", -7, false], ["Berkemas", null, "evening", "a5", -8, false], ["Mudik", "07:00", "morning", "a5", -9, false],
].map(([title, time, slot, areaId, n, done], i) => ({ ...task(`p${i}`, title, time, slot, areaId), date: back(n), done }));
const G = [["Lari 10K", "a0", 10, 8], ["Baca 24 buku", "a1", 24, 21], ["Dana darurat", "a2", 6, 4], ["Makan bareng keluarga", "a5", 50, 37]];
const G2 = [["Portofolio", "a3", 100, 62], ["Ketemu teman lama", "a4", 12, 7]];
const NOTE = ["", "Sarapan bareng Ibu", "Selesai lari tanpa berhenti", "Teman lama menelepon", "Hujan sore yang tenang", "Laporan rampung", "Tidur nyenyak", "Kopi pagi di teras"];
const ENERGI = [80, 60, 100, 60, 80, 40, 80, 60];
/** pekanPenuh: catatan sampai Minggu 20 Desember. semuaArea: tujuan untuk keenam area. beres: tugas hari ini sudah selesai. */
export const penuh = ({ pekanPenuh = false, semuaArea = false, beres = false, air = 8, jurnal = false } = {}) => ({
  version: 1, profile: data.profile, areas: luas, habits: K, tombstones: [],
  tasks: T.map((t) => (beres && t.date === TODAY ? { ...t, done: true } : t)),
  logs: catatan(pekanPenuh).map((l) => (l.habitId === "k0" && l.date === TODAY ? { ...l, value: air } : l)),
  goals: [...G, ...(semuaArea ? G2 : [])].map(([title, areaId, target, progress], rank) => ({ id: `g${rank}`, title, areaId, year: 2026, target, progress, rank, ...at })),
  checkins: ENERGI.map((energy, i) => ({ id: `checkin|${back(i)}`, date: back(i), energy: i || jurnal ? energy : null, mood: i ? (i % 3) + 3 : jurnal ? 4 : null, note: NOTE[i], ...at })),
});
