import { addDays } from "@/domain/dates";
import { areaScores } from "@/domain/lifeBalance";
import { doneDates, rate7d } from "@/domain/habits";
import { currentStreak } from "@/domain/streak";
import { buildDailyScores, trend, heatmapCells, atRiskHabits } from "@/domain/insights";
import type { ScoreItem } from "@/domain/score";
import type { AppData } from "./model";

export function selectToday(d: AppData, today: string) {
  const tasks = d.tasks.filter((t) => t.date === today);
  const logOf = new Map(d.logs.filter((l) => l.date === today).map((l) => [l.habitId, l.value]));
  const extraItems: ScoreItem[] = d.habits
    .filter((h) => !h.archived && h.kind !== "without" && h.cadence === "daily" && h.startDate <= today)
    .map((h) => ({ done: (logOf.get(h.id) ?? 0) >= h.target, weight: 1 }));
  return { tasks, extraItems };
}

export function selectHabits(d: AppData) {
  return d.habits
    .filter((h) => !h.archived)
    .map((h) => ({
      id: h.id, name: h.name, kind: h.kind, target: h.target, cadence: h.cadence, perWeek: h.perWeek, startDate: h.startDate,
      logs: d.logs.filter((l) => l.habitId === h.id).map((l) => ({ date: l.date, value: l.value })),
    }));
}

export const selectGoals = (d: AppData, year: number) =>
  d.goals.filter((g) => g.year === year).sort((a, b) => a.rank - b.rank);

export function selectBalance(d: AppData, today: string) {
  const year = Number(today.slice(0, 4));
  const logsBy = (id: string) => d.logs.filter((l) => l.habitId === id).map((l) => ({ date: l.date, value: l.value }));
  const scores = areaScores(
    d.goals.filter((g) => g.year === year && g.areaId).map((g) => ({ areaId: g.areaId!, progress: (g.progress / g.target) * 100 })),
    d.habits.filter((h) => !h.archived && h.areaId && h.kind !== "without")
      .map((h) => ({ areaId: h.areaId!, rate7d: rate7d(doneDates(logsBy(h.id), h.target), today) })),
  );
  return { areas: [...d.areas].sort((a, b) => a.position - b.position), scores };
}

export function selectInsights(d: AppData, today: string) {
  const since = addDays(today, -26 * 7);
  const dates = Array.from({ length: 26 * 7 }, (_, i) => addDays(since, i + 1));
  const active = d.habits.filter((h) => !h.archived);
  const scores = buildDailyScores(
    dates,
    d.tasks,
    active.map((h) => ({ id: h.id, kind: h.kind, cadence: h.cadence, target: h.target, startDate: h.startDate })),
    d.logs.map((l) => ({ habit_id: l.habitId, date: l.date, value: l.value })),
  );
  const hasActivity = d.tasks.length > 0 || d.logs.length > 0;
  const tracked = active.filter((h) => h.kind !== "without").map((h) => ({
    id: h.id, name: h.name,
    doneDates: doneDates(d.logs.filter((l) => l.habitId === h.id), h.target),
    cadence: h.cadence === "weekly" ? ({ type: "weekly", perWeek: h.perWeek } as const) : ({ type: "daily" } as const),
  }));
  const risk = new Set(atRiskHabits(tracked, today));
  return {
    week: trend(scores, 7, today),
    month: trend(scores, 30, today),
    cells: heatmapCells(hasActivity ? scores : [], 26, today),
    attention: tracked.filter((h) => risk.has(h.id)).map((h) => ({ id: h.id, name: h.name, streak: currentStreak(h.doneDates, today, h.cadence) })),
  };
}
