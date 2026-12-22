import { selectToday, selectHabits, selectGoals, selectBalance, selectInsights } from "./selectors";
import { emptyData, addTask, toggleTask, createHabit, logHabit, createGoal, updateGoalProgress, reorderGoals, type Ctx } from "./model";

let n = 0;
const c = (now = 1): Ctx => ({ now, uid: () => `s${++n}` });
const TODAY = "2026-12-16";
const base = () => emptyData("Asia/Jakarta", c());

describe("selectToday", () => {
  it("returns only today's tasks and counts active daily habits in extraItems", () => {
    let d = addTask(base(), { title: "hari ini", slot: "morning", date: TODAY }, c());
    d = addTask(d, { title: "kemarin", slot: "morning", date: "2026-12-15" }, c());
    d = createHabit(d, { name: "Air", kind: "counter", target: 2, cadence: "daily", perWeek: 3, areaId: null, startDate: TODAY }, c());
    d = createHabit(d, { name: "Gula", kind: "without", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: TODAY }, c());
    d = createHabit(d, { name: "Besok", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: "2026-12-17" }, c());
    const r = selectToday(d, TODAY);
    expect(r.tasks.map((t) => t.title)).toEqual(["hari ini"]);
    expect(r.extraItems).toEqual([{ done: false, weight: 1 }]);
    d = logHabit(d, d.habits[0].id, TODAY, 2, c());
    expect(selectToday(d, TODAY).extraItems).toEqual([{ done: true, weight: 1 }]);
  });
  it("empty data gives empty lists", () => {
    expect(selectToday(base(), TODAY)).toMatchObject({ tasks: [], extraItems: [] });
  });
});

describe("selectHabits", () => {
  it("hides archived habits and attaches logs", () => {
    let d = createHabit(base(), { name: "A", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: TODAY }, c());
    d = logHabit(d, d.habits[0].id, TODAY, 1, c());
    d = { ...d, habits: [...d.habits, { ...d.habits[0], id: "arch", archived: true }] };
    const r = selectHabits(d);
    expect(r).toHaveLength(1);
    expect(r[0].logs).toEqual([{ date: TODAY, value: 1 }]);
  });
});

describe("selectGoals", () => {
  it("filters by year and sorts by rank", () => {
    let d = base();
    for (const t of ["a", "b", "c"]) d = createGoal(d, { title: t, areaId: null, year: 2026, target: 10 }, c());
    d = createGoal(d, { title: "x", areaId: null, year: 2027, target: 10 }, c());
    const [a, b, cc] = d.goals.filter((g) => g.year === 2026).map((g) => g.id);
    d = reorderGoals(d, [cc, a, b], c());
    expect(selectGoals(d, 2026).map((g) => g.id)).toEqual([cc, a, b]);
  });
});

describe("selectBalance", () => {
  it("averages goal progress % and 7-day habit rate per area; empty area absent", () => {
    let d = base();
    const health = d.areas[0].id;
    d = createGoal(d, { title: "g", areaId: health, year: 2026, target: 100 }, c());
    d = updateGoalProgress(d, d.goals[0].id, 50, c());
    const r = selectBalance(d, TODAY);
    expect(r.scores[health]).toBe(50);
    expect(r.scores[d.areas[1].id]).toBeUndefined();
    expect(r.areas).toHaveLength(6);
  });
});

describe("selectInsights", () => {
  it("brand-new user: titik kosong (bukan 0), all-clear attention", () => {
    const r = selectInsights(base(), TODAY);
    expect(r.week).toHaveLength(7);
    expect(r.month).toHaveLength(30);
    expect(r.week.every((p) => p.score === null)).toBe(true);
    expect(r.attention).toEqual([]);
  });
  it("shows today's score and flags a 3-day streak not yet done today", () => {
    let d = addTask(base(), { title: "t", slot: "morning", date: TODAY }, c());
    d = toggleTask(d, d.tasks[0].id, true, c());
    d = createHabit(d, { name: "Gym", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: "2026-12-01" }, c());
    for (const day of ["2026-12-13", "2026-12-14", "2026-12-15"]) d = logHabit(d, d.habits[0].id, day, 1, c());
    const r = selectInsights(d, TODAY);
    expect(r.week.at(-1)!.score).toBe(50); // task done, habit not yet
    expect(r.attention).toEqual([{ id: d.habits[0].id, name: "Gym", streak: 3, unit: "hari" }]);
  });
});
