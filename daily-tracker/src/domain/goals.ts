export const MAX_GOALS_PER_YEAR = 10;

/** Langkah tombol "+": 1 untuk target kecil, 5 untuk target besar seperti persen. */
export const progressStep = (target: number) => (target >= 50 ? 5 : 1);

export function clampProgress(progress: number, target: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(Math.max(0, progress), target);
}

export function moveItem(ids: string[], id: string, dir: -1 | 1): string[] {
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return ids;
  const next = [...ids];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
