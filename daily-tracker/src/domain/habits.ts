import { addDays, fromEpochDay, weekStart } from "./dates";

export type Log = { date: string; value: number };

export function doneDates(logs: Log[], target: number): string[] {
  return logs.filter((l) => l.value >= Math.max(1, target)).map((l) => l.date);
}

/** Monday..Sunday (7 date keys) of the week containing `key`. */
export function weekDates(key: string): string[] {
  const start = fromEpochDay(weekStart(key));
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Percentage (0–100) of the last 7 days (incl. today) that are in `done`. */
export function rate7d(done: string[], today: string): number {
  const set = new Set(done);
  let n = 0;
  for (let i = 0; i < 7; i++) if (set.has(addDays(today, -i))) n++;
  return Math.round((n / 7) * 100);
}
