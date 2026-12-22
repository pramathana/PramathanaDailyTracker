import * as M from "./model";
import { mergeData } from "./merge";
import { selectInsights, selectJournal } from "./selectors";
import { addDays } from "@/domain/dates";
import { energyLink, trend } from "@/domain/insights";

const TODAY = "2026-12-22";
let n = 0;
const c = (now = 5): M.Ctx => ({ now, uid: () => `i${n++}` });
beforeEach(() => { n = 0; });

describe("nama area bawaan", () => {
  const old = (): M.AppData => {
    const d = M.emptyData("Asia/Jakarta", c());
    const en = ["Health", "Mind", "Money", "Work", "Love", "Family"];
    return { ...d, areas: d.areas.map((a, i) => ({ ...a, id: `old${i}`, name: en[i] })) };
  };
  it("data baru memakai bahasa Indonesia", () => {
    expect(M.emptyData("Asia/Jakarta", c()).areas.map((a) => a.name)).toEqual(["Kesehatan", "Pikiran", "Keuangan", "Pekerjaan", "Cinta", "Keluarga"]);
  });
  it("data lama diterjemahkan saat dibaca, dan tidak menjadi 12 area saat bertemu perangkat baru", () => {
    const parsed = M.parseAppData(JSON.stringify(old()));
    expect(parsed.areas.map((a) => a.name)).toContain("Kesehatan");
    expect(mergeData(parsed, M.emptyData("Asia/Jakarta", c())).areas).toHaveLength(6);
  });
  it("nama yang sengaja ditulis pengguna tidak disentuh", () => {
    const d = M.renameArea(M.parseAppData(JSON.stringify(old())), "old3", "Work", c(9));
    expect(M.parseAppData(JSON.stringify(d)).areas.map((a) => a.name)).toContain("Work");
  });
});

describe("insight", () => {
  it("tren membedakan hari tanpa data dari 0%", () => {
    expect(trend([{ date: TODAY, score: 0 }], 7, TODAY).map((p) => p.score)).toEqual([null, null, null, null, null, null, 0]);
  });
  it("rata-rata pengguna baru tidak ditarik turun oleh hari sebelum ia mulai", () => {
    let d = M.createHabit(M.emptyData("Asia/Jakarta", c()), { name: "Yoga", kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: null, startDate: TODAY }, c());
    d = M.logHabit(d, d.habits[0].id, TODAY, 1, c());
    expect(selectInsights(d, TODAY).month.filter((p) => p.score !== null)).toEqual([{ date: TODAY, score: 100 }]);
  });
  it("tingkat keberhasilan dihitung sejak kebiasaan dimulai, mingguan terhadap jatahnya", () => {
    let d = M.emptyData("Asia/Jakarta", c());
    const add = (name: string, startDate: string, cadence: M.Cadence = "daily", perWeek = 7) =>
      (d = M.createHabit(d, { name, kind: "check", target: 1, cadence, perWeek, areaId: null, startDate }, c()));
    add("Harian", addDays(TODAY, -3)); add("Pekanan", addDays(TODAY, -13), "weekly", 2); add("Bebas gula", TODAY);
    d.habits[2].kind = "without";
    [0, 1].forEach((k) => (d = M.logHabit(d, d.habits[0].id, addDays(TODAY, -k), 1, c())));
    [0, 1, 8].forEach((k) => (d = M.logHabit(d, d.habits[1].id, addDays(TODAY, -k), 1, c())));
    expect(selectInsights(d, TODAY).rates.map((r) => [r.name, r.rate])).toEqual([["Pekanan", 75], ["Harian", 50]]);
  });
  it("hubungan energi dan skor baru muncul bila tiap sisi punya 3 hari", () => {
    const p = (energy: number, score: number) => ({ energy, score });
    expect(energyLink([p(80, 90), p(70, 80), p(20, 40), p(30, 50), p(10, 30)])).toBeNull();
    expect(energyLink([p(80, 90), p(60, 80), p(75, 70), p(20, 40), p(59, 50), p(10, 30)])).toEqual({ high: { days: 3, score: 80 }, low: { days: 3, score: 40 } });
  });
});

it("jurnal: hanya hari yang ada catatan atau suasana hatinya, terbaru dulu", () => {
  let d = M.emptyData("Asia/Jakarta", c());
  d = M.setCheckin(d, "2026-12-20", { note: "Hujan" }, c());
  d = M.setCheckin(d, "2026-12-21", { energy: 50 }, c());
  d = M.setCheckin(d, "2026-12-22", { mood: 4 }, c());
  expect(selectJournal(d).map((x) => x.date)).toEqual(["2026-12-22", "2026-12-20"]);
});
