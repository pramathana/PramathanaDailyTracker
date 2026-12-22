import * as M from "./model";
import { mergeData } from "./merge";

let n = 0;
const at = (now: number): M.Ctx => ({ now, uid: () => `i${n++}` });
const base = () => {
  n = 0;
  let d = M.emptyData("Asia/Jakarta", at(1));
  d = M.addTask(d, { title: "A", slot: "morning", date: "2026-12-22", areaId: "i0" }, at(2));
  d = M.addTask(d, { title: "B", slot: "morning", date: "2026-12-22" }, at(3));
  return d;
};

describe("undoChange", () => {
  it("mengembalikan item di posisi semula dan menang atas penghapusan yang sudah tersinkron", () => {
    const before = base();
    const after = M.deleteTask(before, before.tasks[0].id, at(10));
    const back = M.undoChange(after, before, after, at(10));
    expect(back.tasks.map((t) => t.title)).toEqual(["A", "B"]);
    expect(mergeData(back, after).tasks.map((t) => t.title).sort()).toEqual(["A", "B"]);
  });
  it("tidak membatalkan perubahan lain yang dibuat sesudahnya", () => {
    const before = base();
    const after = M.deleteTask(before, before.tasks[0].id, at(10));
    const later = M.toggleTask(after, before.tasks[1].id, true, at(11));
    const back = M.undoChange(later, before, after, at(12));
    expect(back.tasks.map((t) => [t.title, t.done])).toEqual([["A", false], ["B", true]]);
  });
  it("menghapus area lalu urungkan menyambungkan lagi isinya", () => {
    const before = base();
    const after = M.deleteArea(before, "i0", at(10));
    expect(after.tasks[0].areaId).toBeNull();
    const back = M.undoChange(after, before, after, at(11));
    expect(back.areas).toHaveLength(6);
    expect(back.tasks[0].areaId).toBe("i0");
  });
});
