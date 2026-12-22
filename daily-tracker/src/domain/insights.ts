import { addDays, fromEpochDay, weekStart } from "./dates";
import { currentStreak, type Cadence } from "./streak";
import { dayScore } from "./score";

export type DayScore = { date: string; score: number };

export type TrendPoint = { date: string; score: number | null };

/** Tepat `days` titik yang berakhir hari ini; hari tanpa data bernilai null, bukan 0. */
export function trend(scores: DayScore[], days: 7 | 30, today: string): TrendPoint[] {
  const by = new Map(scores.map((s) => [s.date, s.score]));
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    return { date, score: by.get(date) ?? null };
  });
}

/** Rata-rata bulat dari nilai yang ada; null bila semuanya kosong. */
export function average(values: (number | null)[]): number | null {
  const known = values.filter((v): v is number => v !== null);
  return known.length ? Math.round(known.reduce((s, v) => s + v, 0) / known.length) : null;
}

export const HIGH_ENERGY = 60;
const MIN_DAYS = 3;
/** Bandingkan skor di hari berenergi tinggi dan rendah. Null bila datanya terlalu sedikit untuk dibandingkan. */
export function energyLink(days: { energy: number; score: number }[]) {
  const side = (test: (e: number) => boolean) => days.filter((d) => test(d.energy)).map((d) => d.score);
  const high = side((e) => e >= HIGH_ENERGY), low = side((e) => e < HIGH_ENERGY);
  if (high.length < MIN_DAYS || low.length < MIN_DAYS) return null;
  return { high: { days: high.length, score: average(high)! }, low: { days: low.length, score: average(low)! } };
}

/** Persen berhasil dalam `days` hari sejak kebiasaan berjalan; mingguan dihitung terhadap jatah per pekannya. */
export function successRate(done: number, days: number, perWeek: number | null): number {
  const expected = Math.max(1, perWeek === null ? days : (days / 7) * perWeek);
  return Math.min(100, Math.round((done / expected) * 100));
}

/** Habits with a streak of 3+ that are not yet done today. */
export function atRiskHabits(
  habits: { id: string; doneDates: string[]; cadence: Cadence }[],
  today: string,
): string[] {
  return habits
    .filter((h) => {
      if (currentStreak(h.doneDates, today, h.cadence) < 3) return false;
      if (h.cadence.type === "daily") return !h.doneDates.includes(today);
      // weekly: at risk until this week's target is met
      const thisWeek = weekStart(today);
      const n = new Set(h.doneDates.filter((d) => weekStart(d) === thisWeek)).size;
      return n < h.cadence.perWeek;
    })
    .map((h) => h.id);
}

/** weeks*7 cells, Monday-aligned, ending with the current week; score null when no data. */
export function heatmapCells(scores: DayScore[], weeks: number, today: string): { date: string; score: number | null }[] {
  const by = new Map(scores.map((s) => [s.date, s.score]));
  const start = weekStart(today) - (weeks - 1) * 7;
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const date = fromEpochDay(start + i);
    return { date, score: by.get(date) ?? null };
  });
}

type TaskRow = { date: string; done: boolean; weight: number };
type HabitRow = { id: string; kind: string; cadence: string; target: number; startDate: string };
type LogRow = { habit_id: string; date: string; value: number };

/** Per-day score from tasks + active daily check/counter habits. Logs of unknown habits are ignored. */
export function buildDailyScores(dates: string[], tasks: TaskRow[], habits: HabitRow[], logs: LogRow[]): DayScore[] {
  const known = new Set(habits.map((h) => h.id));
  const logOf = new Map<string, number>();
  logs.forEach((l) => known.has(l.habit_id) && logOf.set(`${l.habit_id}|${l.date}`, l.value));
  const tasksOn = new Map<string, TaskRow[]>();
  tasks.forEach((t) => { const l = tasksOn.get(t.date); if (l) l.push(t); else tasksOn.set(t.date, [t]); });
  return dates.map((date) => {
    const items = (tasksOn.get(date) ?? []).map((t) => ({ done: t.done, weight: t.weight }));
    habits
      .filter((h) => h.kind !== "without" && h.cadence === "daily" && h.startDate <= date)
      .forEach((h) => items.push({ done: (logOf.get(`${h.id}|${date}`) ?? 0) >= h.target, weight: 1 }));
    return { date, score: dayScore(items) };
  });
}
