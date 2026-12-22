import * as M from "./model";
import { selectAreasDay, selectDay, selectInsights, selectMonth, selectStones, selectUpcoming, selectWeekStrip, selectWeekSummary } from "./selectors";
import { addDays } from "@/domain/dates";

/** Tiga tahun pemakaian padat: 12 kebiasaan harian dan 6 tugas per hari. */
const T = "2026-12-22";
function heavy(): M.AppData {
  const today = "2026-12-22", days = 3 * 365;
  const d = M.emptyData("Asia/Jakarta");
  for (let h = 0; h < 12; h++) d.habits.push({ id: `h${h}`, name: `H${h}`, kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: d.areas[h % 6].id, startDate: addDays(today, -days), archived: false, updatedAt: 1 });
  for (let n = 0; n < days; n++) {
    const date = addDays(today, -n);
    for (let h = 0; h < 12; h++) d.logs.push({ id: `h${h}|${date}`, habitId: `h${h}`, date, value: 1, updatedAt: 1 });
    for (let t = 0; t < 6; t++) d.tasks.push({ id: `t${n}-${t}`, title: "Tugas contoh", slot: "morning", date, done: true, weight: 1, areaId: null, updatedAt: 1 });
  }
  return d;
}
const ms = (f: () => unknown) => { const t = performance.now(); f(); return performance.now() - t; };

it.each<[string, (d: M.AppData) => unknown]>([
  ["Hari ini", (d) => [selectDay(d, T, T), selectStones(d, T, T), selectAreasDay(d, T, T), selectWeekStrip(d, T, T), selectUpcoming(d, T)]],
  ["Kalender", (d) => selectMonth(d, "2026-12", T)],
  ["Insight", (d) => [selectInsights(d, T), selectWeekSummary(d, T), selectMonth(d, "2026-12", T)]],
])("%s tetap ringan setelah tiga tahun data", (_, run) => {
  const d = heavy();
  run(d);
  // salinan baru = indeks dibangun ulang, seperti setelah setiap ketukan
  // yang tercepat dari lima: mengukur kodenya, bukan kesibukan komputernya
  const best = Math.min(...Array.from({ length: 5 }, () => ms(() => run({ ...d, logs: [...d.logs], tasks: [...d.tasks] }))));
  expect(best).toBeLessThan(120);
});
