import { addDays, toEpochDay, weekStart } from "./dates";

export type Cadence = { type: "daily" } | { type: "weekly"; perWeek: number };

/**
 * Daily: consecutive done days ending today, or yesterday if today isn't done yet.
 * Weekly: consecutive weeks (Mon–Sun) with >= perWeek done days; a current week that
 * is still in progress and not yet met does not break the streak.
 */
export function currentStreak(doneDates: string[], today: string, cadence: Cadence): number {
  const set = new Set(doneDates);
  if (cadence.type === "daily") {
    let cursor = set.has(today) ? today : addDays(today, -1);
    let n = 0;
    while (set.has(cursor)) {
      n++;
      cursor = addDays(cursor, -1);
    }
    return n;
  }
  const perWeek = Math.max(1, cadence.perWeek);
  const counts = new Map<number, number>();
  for (const d of set) {
    const w = weekStart(d);
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  const thisWeek = weekStart(today);
  let w = thisWeek;
  if ((counts.get(w) ?? 0) < perWeek) w -= 7; // in-progress week doesn't break
  let n = 0;
  while ((counts.get(w) ?? 0) >= perWeek) {
    n++;
    w -= 7;
  }
  return n;
}

export function daysWithout(startDate: string, today: string): number {
  return Math.max(0, toEpochDay(today) - toEpochDay(startDate));
}
