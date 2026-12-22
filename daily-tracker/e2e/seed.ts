import type { Page } from "@playwright/test";

/** Isi data contoh hanya di konteks browser uji (bukan di aplikasi). */
export async function seedFilled(page: Page, theme: "light" | "dark" = "dark", perf: "full" | "lite" = "full") {
  await page.addInitScript(({ theme, perf }) => {
    localStorage.setItem("dt-theme", theme);
    localStorage.setItem("dt-perf", perf);
    if (localStorage.getItem("dt-data")) return;
    const key = (n: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date(Date.now() - n * 864e5));
    const areas = [["Health", "#1787c4"], ["Mind", "#d0692f"], ["Money", "#129a86"], ["Work", "#a95fd0"], ["Love", "#a08a1a"], ["Family", "#d9557a"]]
      .map(([name, color], position) => ({ id: `a${position}`, name, color, position, updatedAt: 1 }));
    const H: [string, string, string, number, string, number, string | null][] = [
      ["h0", "Minum air putih", "counter", 8, "daily", 7, "a0"], ["h1", "Baca buku", "counter", 10, "daily", 7, "a1"],
      ["h2", "Jalan kaki 20 menit", "check", 1, "daily", 7, "a0"], ["h3", "Meditasi 5 menit", "check", 1, "daily", 7, "a1"],
      ["h4", "Olahraga", "check", 1, "weekly", 3, "a0"], ["h5", "Tanpa minuman manis", "without", 1, "daily", 7, "a0"],
    ];
    const habits = H.map(([id, name, kind, target, cadence, perWeek, areaId]) => ({ id, name, kind, target, cadence, perWeek, areaId, startDate: key(kind === "without" ? 23 : 60), archived: false, updatedAt: 1 }));
    const logs: object[] = [];
    const log = (habitId: string, n: number, value: number) => logs.push({ id: `${habitId}|${key(n)}`, habitId, date: key(n), value, updatedAt: 1 });
    for (let n = 1; n <= 60; n++) {
      if (n < 13 || n % 4) log("h0", n, 8);
      if (n < 6 || n % 3) log("h1", n, 10);
      if (n % 5) log("h2", n, 1);
      if (n < 20 && n % 2) log("h3", n, 1);
      if (n % 7 === 1 || n % 7 === 3 || n % 7 === 5) log("h4", n, 1);
    }
    log("h0", 0, 5); log("h1", 0, 10); log("h2", 0, 1);
    const T: [string, string | null, string, boolean, string | null, number][] = [
      ["Rapikan meja kerja", "06:30", "morning", true, "a3", 0], ["Kirim laporan mingguan", "09:00", "morning", true, "a3", 0],
      ["Balas pesan Maria soal hari Sabtu", "13:15", "afternoon", false, "a5", 0], ["Siapkan baju untuk besok", null, "evening", false, null, 0],
      ["Bayar listrik", null, "evening", false, "a2", 1], ["Rapat tim", "10:00", "morning", false, "a3", -1], ["Makan siang bareng Ayah", "12:00", "afternoon", false, "a5", -3],
      ["Servis motor", null, "morning", true, null, 4], ["Belanja mingguan", "16:00", "afternoon", true, "a2", 6], ["Cek gigi", "11:00", "afternoon", true, "a0", 12],
    ];
    const tasks = T.map(([title, time, slot, done, areaId, ago], i) => ({ id: `t${i}`, title, time, slot, date: key(ago), done, weight: 1, areaId, updatedAt: 1 }));
    const year = Number(key(0).slice(0, 4));
    const goals = ([["Lari 10K tanpa berhenti", "a0", 10, 7], ["Baca 24 buku", "a1", 24, 18], ["Dana darurat 6 bulan", "a2", 6, 3], ["Selesaikan portofolio", "a3", 100, 80], ["Makan malam keluarga", "a5", 50, 31]] as const)
      .map(([title, areaId, target, progress], rank) => ({ id: `g${rank}`, title, areaId, year, target, progress, rank, updatedAt: 1 }));
    const NOTES = ["Kopi pagi bareng Ibu", "Hujan reda pas pulang", "", "Laporan selesai lebih cepat", "Tidur siang", "Nasi goreng buatan Ayah", "", "Teman lama menelepon", "Taman sepi"];
    const checkins = [70, 60, 85, 45, 90, 75, 40, 65, 30].map((energy, i) => ({ id: `checkin|${key(i)}`, date: key(i), energy, mood: (i % 3) + 3, note: NOTES[i], updatedAt: 1 }));
    localStorage.setItem("dt-data", JSON.stringify({ version: 1, profile: { displayName: "Dewi", tz: "Asia/Jakarta", theme, perfMode: perf, updatedAt: 1 }, areas, tasks, habits, logs, goals, checkins, tombstones: [] }));
  }, { theme, perf });
}
