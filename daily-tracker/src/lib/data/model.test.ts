import {
  emptyData, addTask, toggleTask, deleteTask, createHabit, logHabit, resetWithout, deleteHabit,
  createGoal, updateGoalProgress, reorderGoals, deleteGoal, createArea, renameArea, deleteArea, updateProfile,
  type Ctx,
} from "./model";

let n = 0;
const ctx = (now = 1000): Ctx => ({ now, uid: () => `id${++n}` });
const base = () => emptyData("Asia/Jakarta", ctx());

describe("emptyData", () => {
  it("has 6 default areas and the given timezone", () => {
    const d = base();
    expect(d.areas.map((a) => a.name)).toEqual(["Kesehatan", "Pikiran", "Keuangan", "Pekerjaan", "Cinta", "Keluarga"]);
    expect(d.profile.tz).toBe("Asia/Jakarta");
    expect(d.tasks).toEqual([]);
  });
});

describe("tasks", () => {
  it("adds a trimmed task and ignores blank titles", () => {
    let d = addTask(base(), { title: "  Olahraga ", slot: "morning", date: "2026-12-16" }, ctx(2000));
    expect(d.tasks).toHaveLength(1);
    expect(d.tasks[0]).toMatchObject({ title: "Olahraga", done: false, weight: 1, updatedAt: 2000 });
    d = addTask(d, { title: "   ", slot: "morning", date: "2026-12-16" }, ctx());
    expect(d.tasks).toHaveLength(1);
  });
  it("floors fractional weight and clamps negative to 0", () => {
    const d = addTask(addTask(base(), { title: "a", slot: "morning", date: "x", weight: 2.7 }, ctx()), { title: "b", slot: "morning", date: "x", weight: -3 }, ctx());
    expect(d.tasks.map((t) => t.weight)).toEqual([2, 0]);
  });
  it("toggle updates done and updatedAt; delete leaves a tombstone", () => {
    let d = addTask(base(), { title: "a", slot: "morning", date: "x" }, ctx());
    const id = d.tasks[0].id;
    d = toggleTask(d, id, true, ctx(5000));
    expect(d.tasks[0]).toMatchObject({ done: true, updatedAt: 5000 });
    d = deleteTask(d, id, ctx(6000));
    expect(d.tasks).toEqual([]);
    expect(d.tombstones).toContainEqual({ id, deletedAt: 6000 });
  });
});

describe("habits", () => {
  const withHabit = () => createHabit(base(), { name: "Air", kind: "counter", target: 3, cadence: "daily", perWeek: 3, areaId: null, startDate: "2026-12-10" }, ctx());
  it("logHabit upserts one log per habit+date and never goes negative", () => {
    let d = withHabit();
    const id = d.habits[0].id;
    d = logHabit(d, id, "2026-12-16", 2, ctx());
    d = logHabit(d, id, "2026-12-16", -4, ctx());
    expect(d.logs).toHaveLength(1);
    expect(d.logs[0].value).toBe(0);
    d = logHabit(d, id, "2026-12-16", 1.9, ctx());
    expect(d.logs[0].value).toBe(1);
  });
  it("ignores logs for unknown habits and malformed dates", () => {
    const d = withHabit();
    expect(logHabit(d, "nope", "2026-12-16", 1, ctx()).logs).toEqual([]);
    expect(logHabit(d, d.habits[0].id, "16-12-2026", 1, ctx()).logs).toEqual([]);
  });
  it("deleting a habit removes its logs and tombstones them", () => {
    let d = withHabit();
    const id = d.habits[0].id;
    d = logHabit(d, id, "2026-12-16", 1, ctx());
    const logId = d.logs[0].id;
    d = deleteHabit(d, id, ctx(9000));
    expect(d.habits).toEqual([]);
    expect(d.logs).toEqual([]);
    expect(d.tombstones.map((t) => t.id)).toEqual(expect.arrayContaining([id, logId]));
  });
  it("resetWithout sets startDate to today", () => {
    let d = createHabit(base(), { name: "Gula", kind: "without", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: "2026-12-01" }, ctx());
    d = resetWithout(d, d.habits[0].id, "2026-12-16", ctx());
    expect(d.habits[0].startDate).toBe("2026-12-16");
  });
});

describe("goals", () => {
  const mk = (d = base(), t = "g", year = 2027) => createGoal(d, { title: t, areaId: null, year, target: 100 }, ctx());
  it("caps at 10 goals per year but allows another year", () => {
    let d = base();
    for (let i = 0; i < 11; i++) d = mk(d, `g${i}`);
    expect(d.goals.filter((g) => g.year === 2027)).toHaveLength(10);
    d = mk(d, "other", 2028);
    expect(d.goals).toHaveLength(11);
  });
  it("clamps progress to [0,target]", () => {
    let d = mk();
    d = updateGoalProgress(d, d.goals[0].id, 250, ctx());
    expect(d.goals[0].progress).toBe(100);
    d = updateGoalProgress(d, d.goals[0].id, -5, ctx());
    expect(d.goals[0].progress).toBe(0);
  });
  it("reorder assigns ranks in the given order", () => {
    let d = mk(mk(mk(base(), "a"), "b"), "c");
    const [a, b, c] = d.goals.map((g) => g.id);
    d = reorderGoals(d, [c, a, b], ctx());
    expect([...d.goals].sort((x, y) => x.rank - y.rank).map((g) => g.id)).toEqual([c, a, b]);
  });
  it("deleteGoal tombstones", () => {
    let d = mk();
    const id = d.goals[0].id;
    d = deleteGoal(d, id, ctx());
    expect(d.goals).toEqual([]);
    expect(d.tombstones.some((t) => t.id === id)).toBe(true);
  });
});

describe("areas", () => {
  it("delete detaches tasks/habits/goals (areaId → null) instead of deleting them", () => {
    let d = base();
    const area = d.areas[0].id;
    d = createGoal(d, { title: "g", areaId: area, year: 2027, target: 10 }, ctx());
    d = createHabit(d, { name: "h", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: area, startDate: "x" }, ctx());
    d = deleteArea(d, area, ctx(7000));
    expect(d.areas.find((a) => a.id === area)).toBeUndefined();
    expect(d.goals[0].areaId).toBeNull();
    expect(d.habits[0]).toMatchObject({ areaId: null, updatedAt: 7000 });
  });
  it("create/rename trim and ignore blanks", () => {
    let d = createArea(base(), { name: " Hobi ", color: "#fff" }, ctx());
    expect(d.areas.at(-1)!.name).toBe("Hobi");
    d = renameArea(d, d.areas.at(-1)!.id, "  ", ctx());
    expect(d.areas.at(-1)!.name).toBe("Hobi");
    d = createArea(d, { name: " ", color: "#fff" }, ctx());
    expect(d.areas).toHaveLength(7);
  });
});

describe("profile", () => {
  it("rejects an invalid timezone", () => {
    const d = updateProfile(base(), { displayName: "A", tz: "Mars/Olympus", theme: "dark", perfMode: "auto" }, ctx());
    expect(d.profile.tz).toBe("Asia/Jakarta");
  });
  it("accepts valid values", () => {
    const d = updateProfile(base(), { displayName: " Dewi ", tz: "Asia/Makassar", theme: "dark", perfMode: "lite" }, ctx(3000));
    expect(d.profile).toMatchObject({ displayName: "Dewi", tz: "Asia/Makassar", theme: "dark", perfMode: "lite", updatedAt: 3000 });
  });
});

import { wipe, parseAppData } from "./model";

describe("wipe", () => {
  it("removes tasks/habits/logs/goals with tombstones, keeps areas and profile", () => {
    let d = addTask(base(), { title: "a", slot: "morning", date: "2026-12-16" }, ctx(10));
    d = createHabit(d, { name: "h", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null, startDate: "x" }, ctx(10));
    d = logHabit(d, d.habits[0].id, "2026-12-16", 1, ctx(10));
    const ids = [...d.tasks, ...d.habits, ...d.logs].map((x) => x.id);
    const w = wipe(d, ctx(99));
    expect([w.tasks, w.habits, w.logs, w.goals]).toEqual([[], [], [], []]);
    expect(w.areas).toEqual(d.areas);
    expect(w.profile).toEqual(d.profile);
    for (const id of ids) expect(w.tombstones.find((t) => t.id === id)?.deletedAt).toBe(99);
  });
});

describe("parseAppData", () => {
  it("accepts a valid export and rejects junk", () => {
    const d = base();
    expect(parseAppData(JSON.stringify(d))).toEqual(d);
    expect(() => parseAppData("nope")).toThrow();
    expect(() => parseAppData(JSON.stringify({ version: 2 }))).toThrow();
    expect(() => parseAppData(JSON.stringify({ ...d, tasks: "x" }))).toThrow();
  });
});

import { reviveAll } from "./model";
describe("reviveAll", () => {
  it("stamps every item with now and drops tombstones (explicit restore)", () => {
    let d = addTask(base(), { title: "a", slot: "morning", date: "2026-12-16" }, ctx(10));
    d = { ...d, tombstones: [{ id: "x", deletedAt: 5 }] };
    const r = reviveAll(d, ctx(500));
    expect(r.tasks[0].updatedAt).toBe(500);
    expect(r.areas.every((a) => a.updatedAt === 500)).toBe(true);
    expect(r.tombstones).toEqual([]);
    expect(r.profile.updatedAt).toBe(d.profile.updatedAt); // profil lokal tidak ditimpa
  });
});
