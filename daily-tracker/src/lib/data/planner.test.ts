import * as M from "./model";
import { selectAreasDay, selectWeekSummary, selectMonth, selectStones, selectUpcoming, selectWeekStrip, selectWeekTable } from "./selectors";

const TODAY = "2026-12-22"; // Selasa
let n = 0;
const c = (): M.Ctx => ({ now: 10 + n, uid: () => `i${n++}` });
let d: M.AppData;
beforeEach(() => { n = 0; d = M.emptyData("Asia/Jakarta", c()); });
const task = (title: string, o: Partial<Parameters<typeof M.addTask>[1]> & { done?: boolean } = {}) => {
  const { done, ...i } = o;
  d = M.addTask(d, { title, slot: "morning", date: TODAY, ...i }, c());
  if (done) d = M.toggleTask(d, d.tasks.at(-1)!.id, true, c());
};
const habit = (name: string, o: Partial<Parameters<typeof M.createHabit>[1]> = {}) =>
  (d = M.createHabit(d, { name, kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: null, startDate: "2026-12-01", ...o }, c()));
const log = (i: number, date = TODAY, v = 1) => (d = M.logHabit(d, d.habits[i].id, date, v, c()));

describe("jam tugas", () => {
  it("waktu hari mengikuti jam; jam tidak sah diabaikan; bisa dikosongkan lagi", () => {
    task("Gym", { time: "19:30" });
    task("Aneh", { time: "25:00" });
    expect(d.tasks.map((t) => [t.time, t.slot])).toEqual([["19:30", "evening"], [null, "morning"]]);
    const id = d.tasks[0].id;
    expect(M.updateTask(d, id, { time: "06:15" }, c()).tasks[0]).toMatchObject({ time: "06:15", slot: "morning" });
    expect(M.updateTask(d, id, { time: null }, c()).tasks[0]).toMatchObject({ time: null, slot: "evening" });
    expect(M.updateTask(d, id, { time: "9:99" }, c())).toBe(d);
  });
});

it("batu membagi habis yang dinilai: jumlahnya sama dengan total hari itu", () => {
  task("Gym", { time: "06:00", done: true }); task("Laporan");
  habit("Air", { kind: "counter", target: 8 }); habit("Yoga"); habit("Renang", { cadence: "weekly", perWeek: 2 }); habit("Gula", { kind: "without" });
  log(1);
  expect(selectStones(d, TODAY, TODAY).map((s) => [s.key, s.done, s.total])).toEqual([
    ["habits", 1, 1], ["trackers", 0, 1], ["tasks", 0, 1], ["schedule", 1, 1],
  ]);
});

describe("area pada satu hari", () => {
  it("menghitung tugas dan kebiasaan per area, urut posisi, yang tanpa area terakhir, area kosong tidak tampil", () => {
    const [health, , money] = d.areas;
    task("Bayar listrik", { areaId: money.id }); task("Bebas", { done: true });
    habit("Yoga", { areaId: health.id }); log(0);
    const r = selectAreasDay(d, TODAY, TODAY);
    expect(r.map((a) => [a.name, a.done, a.total, a.pct])).toEqual([["Kesehatan", 1, 1, 100], ["Keuangan", 0, 1, 0], ["Tanpa area", 1, 1, 100]]);
    expect(r[1].items).toEqual([{ id: d.tasks[0].id, title: "Bayar listrik", done: false, note: "" }]);
  });
});

it("strip pekan: skor tiap hari, null untuk hari kosong dan hari depan yang belum punya isi", () => {
  task("Kemarin", { date: "2026-12-21", done: true }); task("Besok", { date: "2026-12-23" });
  const s = selectWeekStrip(d, TODAY, TODAY);
  expect(s.map((x) => x.date)[0]).toBe("2026-12-21");
  expect(s.map((x) => x.score)).toEqual([100, null, null, null, null, null, null]);
});

it("akan datang: 7 hari setelah tanggal, urut tanggal lalu jam, tanpa yang selesai", () => {
  task("Lusa siang", { date: "2026-12-24", time: "13:00" }); task("Lusa pagi", { date: "2026-12-24", time: "07:00" });
  task("Lusa bebas", { date: "2026-12-24" }); task("Besok", { date: "2026-12-23" }); task("Beres", { date: "2026-12-23", done: true }); task("Jauh", { date: "2026-12-30" });
  expect(selectUpcoming(d, TODAY).map((t) => t.title)).toEqual(["Besok", "Lusa pagi", "Lusa siang", "Lusa bebas"]);
});

it("bulan: kisi Senin sampai Minggu dan ringkasannya", () => {
  task("A", { date: "2026-12-05", done: true }); task("B", { date: "2026-12-06" }); task("Januari", { date: "2027-01-01" });
  d = M.setCheckin(d, "2026-12-05", { note: "Hujan" }, c());
  const m = selectMonth(d, "2026-12", TODAY);
  expect(m.cells[0]).toMatchObject({ date: "2026-11-30", inMonth: false });
  expect(m.cells).toHaveLength(35);
  expect(m.cells.at(-1)!.date).toBe("2027-01-03");
  expect(m.cells.find((x) => x.date === "2026-12-05")).toMatchObject({ score: 100, tasks: [expect.objectContaining({ title: "A" })] });
  expect(m.summary).toEqual({ average: 50, fullDays: 1, tasksDone: 1, notes: 1 });
});

it("tabel pekan: tujuh hari per kebiasaan dengan jumlah dan rangkaiannya", () => {
  habit("Yoga"); log(0, "2026-12-21"); log(0);
  habit("Gula", { kind: "without" });
  const t = selectWeekTable(d, TODAY, TODAY);
  expect(t.map((r) => [r.name, r.days.filter(Boolean).length, r.goal, r.streak])).toEqual([["Yoga", 2, 7, 2]]);
});

it("cek diri bisa diisi untuk tanggal lain dan catatannya boleh panjang", () => {
  d = M.setCheckin(d, "2026-12-20", { note: "x".repeat(2500) }, c());
  expect(d.checkins[0]).toMatchObject({ date: "2026-12-20" });
  expect(d.checkins[0].note).toHaveLength(2000);
});

it("ringkasan 7 hari: yang selesai per area, rangkaian terpanjang, hari penuh, energi", () => {
  const [health] = d.areas;
  task("A", { areaId: health.id, done: true }); task("B", { date: "2026-12-20", done: true }); task("Lama", { date: "2026-12-10", done: true });
  habit("Yoga", { areaId: health.id }); log(0); log(0, "2026-12-21");
  d = M.setCheckin(d, TODAY, { energy: 80 }, c()); d = M.setCheckin(d, "2026-12-21", { energy: 40 }, c());
  const s = selectWeekSummary(d, TODAY);
  expect(s.areas.map((a) => [a.name, a.done])).toEqual([["Kesehatan", 3], ["Tanpa area", 1]]);
  expect(s).toMatchObject({ done: 4, best: { name: "Yoga", streak: 2, unit: "hari" }, energy: 60 });
  expect(s.fullDays).toBe(2); // 21 dan 22 Des; tanggal 20 punya Yoga yang terlewat
});
