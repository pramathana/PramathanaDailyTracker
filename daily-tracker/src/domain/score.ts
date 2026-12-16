export type ScoreItem = { done: boolean; weight: number };

/** Weighted completion percentage, 0–100 (integer). Empty / zero weight → 0. */
export function dayScore(items: ScoreItem[]): number {
  const total = items.reduce((s, i) => s + Math.max(0, i.weight), 0);
  if (total === 0) return 0;
  const done = items.reduce((s, i) => s + (i.done ? Math.max(0, i.weight) : 0), 0);
  return Math.round((done / total) * 100);
}
