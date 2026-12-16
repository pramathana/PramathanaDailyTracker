import { addDays, fromEpochDay, weekStart } from "./dates";
import { currentStreak, type Cadence } from "./streak";
import { dayScore } from "./score";

export type DayScore = { date: string; score: number };

/** Exactly `days` points ending today; days without data are 0. */
export function trend(scores: DayScore[], days: 7 | 30, today: string): DayScore[] {
  const by = new Map(scores.map((s) => [s.date, s.score]));
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    return { date, score: by.get(date) ?? 0 };
  });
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
  return dates.map((date) => {
    const items = tasks.filter((t) => t.date === date).map((t) => ({ done: t.done, weight: t.weight }));
    habits
      .filter((h) => h.kind !== "without" && h.cadence === "daily" && h.startDate <= date)
      .forEach((h) => items.push({ done: (logOf.get(`${h.id}|${date}`) ?? 0) >= h.target, weight: 1 }));
    return { date, score: dayScore(items) };
  });
}
