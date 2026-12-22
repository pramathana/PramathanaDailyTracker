import { emptyData, addTask, toggleTask, createHabit, logHabit, type Ctx, type Kind, type AppData } from "./model";
import { selectDay, selectInsights, selectToday } from "./selectors";
import { dayScore } from "@/domain/score";

let n = 0;
const c = (): Ctx => ({ now: 1000 + n, uid: () => `d${++n}` });
const TODAY = "2026-12-22"; // Selasa
const base = () => emptyData("Asia/Jakarta", c());
const habit = (d: AppData, name: string, o: { kind?: Kind; target?: number; cadence?: "daily" | "weekly"; startDate?: string } = {}) =>
  createHabit(d, { name, kind: o.kind ?? "check", target: o.target ?? 1, cadence: o.cadence ?? "daily", perWeek: 3, areaId: null, startDate: o.startDate ?? "2026-12-21" }, c());

describe("selectDay", () => {
  it("skor sama dengan rumus dasarnya; mingguan dan 'hari tanpa' tidak dihitung", () => {
    let d = addTask(base(), { title: "a", slot: "morning", date: TODAY }, c());
    d = toggleTask(d, d.tasks[0].id, true, c());
    d = habit(habit(habit(d, "Baca"), "Gym", { cadence: "weekly" }), "Tanpa gula", { kind: "without" });
    const r = selectDay(d, TODAY, TODAY), t = selectToday(d, TODAY);
    expect(r.score).toBe(dayScore([...t.tasks, ...t.extraItems]));
    expect(r).toMatchObject({ score: 50, done: 1, total: 2 });
    expect(r.habits).toHaveLength(3);
  });

  it("baris kebiasaan berisi nilai hari ini, 7 hari pekan ini, dan rangkaian", () => {
    let d = habit(base(), "Air", { kind: "counter", target: 2 });
    const id = d.habits[0].id;
    d = logHabit(logHabit(d, id, "2026-12-21", 2, c()), id, TODAY, 1, c());
    expect(selectDay(d, TODAY, TODAY).habits[0]).toMatchObject({ value: 1, done: false, streak: 1, weekDone: [true, false, false, false, false, false, false] });
  });
});

describe("heatmap", () => {
  it("hari sebelum mulai memakai aplikasi bernilai null, bukan 0%", () => {
    const d = habit(base(), "Baca", { startDate: TODAY });
    const cells = selectInsights(d, TODAY).cells;
    expect(cells.find((x) => x.date === "2026-12-01")!.score).toBeNull();
    expect(cells.find((x) => x.date === TODAY)!.score).toBe(0);
  });
});
