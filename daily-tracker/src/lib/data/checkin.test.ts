import { emptyData, setCheckin, parseAppData, wipe, reviveAll, createHabit, type AppData, type Ctx } from "./model";
import { mergeData } from "./merge";

const D = "2026-12-22";
const ctx = (now: number): Ctx => ({ now, uid: () => crypto.randomUUID() });
const base = () => emptyData("Asia/Jakarta", ctx(1));

describe("setCheckin", () => {
  it("menggabungkan isian parsial ke satu entri per tanggal", () => {
    let d = setCheckin(base(), D, { energy: 70 }, ctx(10));
    d = setCheckin(d, D, { mood: 4 }, ctx(20));
    d = setCheckin(d, D, { note: "Kopi pagi" }, ctx(30));
    expect(d.checkins).toEqual([{ id: `checkin|${D}`, date: D, energy: 70, mood: 4, note: "Kopi pagi", updatedAt: 30 }]);
  });
  it("menjepit energi 0-100, mood 1-5, dan panjang catatan 2000", () => {
    let d = setCheckin(base(), D, { energy: 140, mood: 9, note: "x".repeat(2400) }, ctx(10));
    expect(d.checkins[0]).toMatchObject({ energy: 100, mood: 5 });
    expect(d.checkins[0].note).toHaveLength(2000);
    d = setCheckin(d, D, { energy: -5, mood: 0 }, ctx(20));
    expect(d.checkins[0]).toMatchObject({ energy: 0, mood: 1 });
  });
  it("mengabaikan tanggal yang tidak valid", () => {
    const d = base();
    expect(setCheckin(d, "besok", { energy: 5 }, ctx(10))).toBe(d);
  });
});

describe("kompatibilitas file data", () => {
  it("file lama tanpa checkins terbuka utuh", () => {
    const d = createHabit(base(), { name: "Gym", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: D }, ctx(5));
    const old = { ...d } as Partial<AppData>;
    delete old.checkins;
    const parsed = parseAppData(JSON.stringify(old));
    expect(parsed.checkins).toEqual([]);
    expect(parsed.habits[0].name).toBe("Gym");
  });
  it("checkins yang bukan daftar ditolak", () => {
    expect(() => parseAppData(JSON.stringify({ ...base(), checkins: "rusak" }))).toThrow(/Format data/);
  });
});

describe("sinkron checkins", () => {
  it("entri terbaru menang dan entri beda hari digabung", () => {
    const b = base();
    const hp = setCheckin(b, D, { energy: 40 }, ctx(10));
    const laptop = setCheckin(setCheckin(b, D, { energy: 80 }, ctx(20)), "2026-12-21", { mood: 3 }, ctx(21));
    const m = mergeData(hp, laptop);
    expect(m.checkins.map((c) => [c.date, c.energy])).toEqual([["2026-12-21", null], [D, 80]]);
    expect(mergeData(laptop, hp)).toEqual(m);
  });
  it("hapus semua ikut menghapus checkin, dan isian baru sesudahnya tetap hidup", () => {
    const filled = setCheckin(base(), D, { energy: 40 }, ctx(10));
    const wiped = wipe(filled, ctx(20));
    expect(wiped.checkins).toEqual([]);
    expect(mergeData(wiped, filled).checkins).toEqual([]);
    const again = setCheckin(wiped, D, { energy: 90 }, ctx(20));
    expect(mergeData(again, again).checkins[0].energy).toBe(90);
  });
  it("reviveAll menandai checkin sebagai terbaru", () => {
    expect(reviveAll(setCheckin(base(), D, { mood: 2 }, ctx(10)), ctx(99)).checkins[0].updatedAt).toBe(99);
  });
});

describe("dua perangkat baru", () => {
  it("tetap 6 area dan kebiasaan dari kedua sisi menunjuk area yang ada", () => {
    const mk = (name: string, t: number) => {
      const d = emptyData("Asia/Jakarta", ctx(t));
      return createHabit(d, { name, kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: d.areas[0].id, startDate: D }, ctx(t));
    };
    const a = mk("dari HP", 10), b = mk("dari laptop", 20);
    const m = mergeData(a, b);
    expect(m.areas.map((x) => x.name)).toEqual(["Kesehatan", "Pikiran", "Keuangan", "Pekerjaan", "Cinta", "Keluarga"]);
    expect(m.habits).toHaveLength(2);
    expect(new Set(m.habits.map((h) => h.areaId))).toEqual(new Set([m.areas[0].id]));
    expect(mergeData(b, a)).toEqual(m);
    expect(mergeData(m, m)).toEqual(m);
    expect(mergeData(b, m)).toEqual(m);
  });
});
