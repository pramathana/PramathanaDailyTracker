import * as M from "./model";
import { selectDay, selectOverdue } from "./selectors";

const TODAY = "2026-12-22";
let n = 0;
const at = (now: number): M.Ctx => ({ now, uid: () => `i${n++}` });
beforeEach(() => { n = 0; });
const task = (d: M.AppData, title: string, date: string) => M.addTask(d, { title, slot: "morning", date }, at(2));

describe("tugas", () => {
  it("bisa diganti judul, waktu, dan tanggalnya; isian buruk diabaikan", () => {
    const d = task(M.emptyData("Asia/Jakarta", at(1)), "Lapran", TODAY);
    const id = d.tasks[0].id;
    expect(M.updateTask(d, id, { title: " Laporan ", slot: "evening", date: "2026-12-23" }, at(9)).tasks[0])
      .toMatchObject({ title: "Laporan", slot: "evening", date: "2026-12-23", updatedAt: 9 });
    expect(M.updateTask(d, id, { title: "  ", date: "besok" }, at(9))).toBe(d);
  });
  it("yang belum selesai dari hari lalu muncul, terbaru dulu; yang selesai, hari ini, dan lebih dari 14 hari tidak", () => {
    let d = M.emptyData("Asia/Jakarta", at(1));
    for (const [t, date] of [["Kemarin", "2026-12-21"], ["Lusa lalu", "2026-12-20"], ["Hari ini", TODAY], ["Kuno", "2026-12-07"], ["Batas", "2026-12-08"], ["Beres", "2026-12-21"]]) d = task(d, t, date);
    d = M.toggleTask(d, d.tasks.find((t) => t.title === "Beres")!.id, true, at(3));
    expect(selectOverdue(d, TODAY).map((t) => t.title)).toEqual(["Kemarin", "Lusa lalu", "Batas"]);
  });
  it("memindahkan beberapa tugas sekaligus", () => {
    let d = M.emptyData("Asia/Jakarta", at(1));
    d = task(task(d, "A", "2026-12-20"), "B", "2026-12-21");
    expect(M.moveTasks(d, d.tasks.map((t) => t.id), TODAY, at(5)).tasks.map((t) => t.date)).toEqual([TODAY, TODAY]);
    expect(M.moveTasks(d, d.tasks.map((t) => t.id), "x", at(5))).toBe(d);
  });
});

describe("kebiasaan dan tujuan", () => {
  it("mengubah kebiasaan mempertahankan riwayat; target dan jumlah per pekan dijaga wajar", () => {
    let d = M.createHabit(M.emptyData("Asia/Jakarta", at(1)), { name: "Air", kind: "counter", target: 8, cadence: "daily", perWeek: 7, areaId: null, startDate: TODAY }, at(2));
    const id = d.habits[0].id;
    d = M.logHabit(d, id, TODAY, 6, at(3));
    const e = M.updateHabit(d, id, { name: "Air putih", target: 6, cadence: "weekly", perWeek: 99, areaId: "i0" }, at(4));
    expect(e.habits[0]).toMatchObject({ name: "Air putih", kind: "counter", target: 6, cadence: "weekly", perWeek: 7, areaId: "i0" });
    expect(e.logs).toHaveLength(1);
    expect(M.updateHabit(d, id, { name: " " }, at(4))).toBe(d);
  });
  it("menurunkan target tujuan ikut membatasi progres", () => {
    let d = M.createGoal(M.emptyData("Asia/Jakarta", at(1)), { title: "Buku", areaId: null, year: 2026, target: 24 }, at(2));
    d = M.updateGoalProgress(d, d.goals[0].id, 20, at(3));
    expect(M.updateGoal(d, d.goals[0].id, { title: "Baca", target: 12 }, at(4)).goals[0]).toMatchObject({ title: "Baca", target: 12, progress: 12 });
  });
});

describe("selectDay", () => {
  it("menilai hari lampau memakai catatan hari itu, tanpa kebiasaan yang belum dimulai", () => {
    let d = M.emptyData("Asia/Jakarta", at(1));
    const h = (name: string, startDate: string) => { d = M.createHabit(d, { name, kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: null, startDate }, at(2)); };
    h("Lama", "2026-12-01"); h("Baru", TODAY);
    d = M.logHabit(d, d.habits[0].id, "2026-12-20", 1, at(3));
    d = task(d, "Tugas 20", "2026-12-20");
    const past = selectDay(d, "2026-12-20", TODAY);
    expect(past.habits.map((x) => [x.name, x.done])).toEqual([["Lama", true]]);
    expect(past).toMatchObject({ score: 50, done: 1, total: 2 });
    expect(selectDay(d, TODAY, TODAY).habits).toHaveLength(2);
  });
  it("hari depan hanya berisi tugas", () => {
    let d = M.createHabit(M.emptyData("Asia/Jakarta", at(1)), { name: "Lama", kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: null, startDate: TODAY }, at(2));
    d = task(d, "Besok", "2026-12-23");
    expect(selectDay(d, "2026-12-23", TODAY)).toMatchObject({ habits: [], total: 1 });
  });
});
