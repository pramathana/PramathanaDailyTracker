import { mergeData } from "./merge";
import { emptyData, addTask, toggleTask, deleteTask, type AppData, type Ctx } from "./model";

let n = 0;
const ctx = (now: number): Ctx => ({ now, uid: () => `m${++n}` });
const seed = () => emptyData("Asia/Jakarta", { now: 1, uid: (() => { let i = 0; return () => `area${++i}`; })() });
const withTask = (d: AppData, title: string, now: number, id: string) =>
  addTask(d, { title, slot: "morning", date: "2026-12-16" }, { now, uid: () => id });

describe("mergeData", () => {
  it("unions items created on different devices", () => {
    const base = seed();
    const a = withTask(base, "dari HP", 10, "t1");
    const b = withTask(base, "dari laptop", 11, "t2");
    const m = mergeData(a, b);
    expect(m.tasks.map((t) => t.id).sort()).toEqual(["t1", "t2"]);
  });

  it("newest updatedAt wins for the same item", () => {
    const base = withTask(seed(), "x", 10, "t1");
    const a = toggleTask(base, "t1", true, ctx(20));
    const b = toggleTask(base, "t1", false, ctx(30));
    expect(mergeData(a, b).tasks[0]).toMatchObject({ done: false, updatedAt: 30 });
    expect(mergeData(b, a).tasks[0]).toMatchObject({ done: false, updatedAt: 30 });
  });

  it("a newer delete beats an older edit; a newer edit beats an older delete", () => {
    const base = withTask(seed(), "x", 10, "t1");
    const deleted = deleteTask(base, "t1", ctx(40));
    const editedOld = toggleTask(base, "t1", true, ctx(20));
    const editedNew = toggleTask(base, "t1", true, ctx(50));
    expect(mergeData(deleted, editedOld).tasks).toEqual([]);
    expect(mergeData(editedOld, deleted).tasks).toEqual([]);
    const revived = mergeData(deleted, editedNew);
    expect(revived.tasks).toHaveLength(1);
    expect(revived.tombstones.find((t) => t.id === "t1")).toBeUndefined();
  });

  it("is idempotent and order-independent", () => {
    const base = seed();
    const a = withTask(base, "a", 10, "t1");
    const b = deleteTask(withTask(base, "b", 11, "t2"), "t2", ctx(12));
    const m1 = mergeData(a, b);
    expect(mergeData(m1, m1)).toEqual(m1);
    expect(mergeData(a, b)).toEqual(mergeData(b, a));
  });

  it("newest profile wins", () => {
    const a = { ...seed(), profile: { ...seed().profile, displayName: "A", updatedAt: 5 } };
    const b = { ...seed(), profile: { ...seed().profile, displayName: "B", updatedAt: 9 } };
    expect(mergeData(a, b).profile.displayName).toBe("B");
  });

  it("merging with empty remote keeps all local data", () => {
    const a = withTask(seed(), "a", 10, "t1");
    expect(mergeData(a, seed()).tasks).toHaveLength(1);
  });
});
