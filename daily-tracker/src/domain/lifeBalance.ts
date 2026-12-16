export type GoalInput = { areaId: string; progress: number };
export type HabitInput = { areaId: string; rate7d: number };

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** Average 0–100 per area that has data. Areas without data are absent: callers use `?? 0`. */
export function areaScores(goals: GoalInput[], habits: HabitInput[]): Record<string, number> {
  const acc: Record<string, { sum: number; n: number }> = {};
  const add = (id: string, v: number) => {
    const a = (acc[id] ??= { sum: 0, n: 0 });
    a.sum += clamp(v);
    a.n++;
  };
  goals.forEach((g) => add(g.areaId, g.progress));
  habits.forEach((h) => add(h.areaId, h.rate7d));
  return Object.fromEntries(Object.entries(acc).map(([id, a]) => [id, Math.round(a.sum / a.n)]));
}
