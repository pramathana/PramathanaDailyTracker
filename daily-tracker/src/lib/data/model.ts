import { clampProgress, MAX_GOALS_PER_YEAR } from "@/domain/goals";

export type Slot = "morning" | "afternoon" | "evening";
export type Kind = "check" | "counter" | "without";
export type Cadence = "daily" | "weekly";
export type Theme = "light" | "dark" | "auto";
export type Perf = "auto" | "lite" | "full";

export type Task = { id: string; title: string; slot: Slot; date: string; done: boolean; weight: number; areaId: string | null; updatedAt: number };
export type Habit = { id: string; name: string; kind: Kind; target: number; cadence: Cadence; perWeek: number; areaId: string | null; startDate: string; archived: boolean; updatedAt: number };
export type Log = { id: string; habitId: string; date: string; value: number; updatedAt: number };
export type Goal = { id: string; title: string; areaId: string | null; year: number; target: number; progress: number; rank: number; updatedAt: number };
export type Area = { id: string; name: string; color: string; position: number; updatedAt: number };
export type Profile = { displayName: string; tz: string; theme: Theme; perfMode: Perf; updatedAt: number };
export type Tombstone = { id: string; deletedAt: number };

export type AppData = {
  version: 1;
  profile: Profile;
  areas: Area[];
  tasks: Task[];
  habits: Habit[];
  logs: Log[];
  goals: Goal[];
  tombstones: Tombstone[];
};

export type Ctx = { now: number; uid: () => string };
export const defaultCtx = (): Ctx => ({ now: Date.now(), uid: () => crypto.randomUUID() });

const DEFAULT_AREAS: [string, string][] = [
  ["Health", "#5ad1a0"], ["Mind", "#8f7cf0"], ["Money", "#f0c36a"],
  ["Work", "#6aa9f0"], ["Love", "#f08fa8"], ["Family", "#f0a56a"],
];

export function emptyData(tz: string, c: Ctx = defaultCtx()): AppData {
  return {
    version: 1,
    profile: { displayName: "", tz, theme: "auto", perfMode: "auto", updatedAt: c.now },
    areas: DEFAULT_AREAS.map(([name, color], position) => ({ id: c.uid(), name, color, position, updatedAt: c.now })),
    tasks: [], habits: [], logs: [], goals: [], tombstones: [],
  };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLOTS: Slot[] = ["morning", "afternoon", "evening"];
const int = (n: number, min = 0) => Math.max(min, Math.floor(Number.isFinite(n) ? n : min));
const tomb = (d: AppData, ids: string[], c: Ctx): AppData => ({
  ...d, tombstones: [...d.tombstones.filter((t) => !ids.includes(t.id)), ...ids.map((id) => ({ id, deletedAt: c.now }))],
});

// ---- tasks
export function addTask(d: AppData, i: { title: string; slot: Slot; date: string; weight?: number; areaId?: string | null }, c: Ctx): AppData {
  const title = i.title.trim().slice(0, 200);
  if (!title || !SLOTS.includes(i.slot)) return d;
  const t: Task = { id: c.uid(), title, slot: i.slot, date: i.date, done: false, weight: int(i.weight ?? 1), areaId: i.areaId ?? null, updatedAt: c.now };
  return { ...d, tasks: [...d.tasks, t] };
}
export const toggleTask = (d: AppData, id: string, done: boolean, c: Ctx): AppData => ({
  ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done, updatedAt: c.now } : t)),
});
export const deleteTask = (d: AppData, id: string, c: Ctx): AppData =>
  tomb({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }, [id], c);

// ---- habits
export function createHabit(d: AppData, i: { name: string; kind: Kind; target: number; cadence: Cadence; perWeek: number; areaId: string | null; startDate: string }, c: Ctx): AppData {
  const name = i.name.trim().slice(0, 120);
  if (!name) return d;
  const h: Habit = {
    id: c.uid(), name, kind: i.kind, target: int(i.target, 1), cadence: i.cadence,
    perWeek: Math.min(7, int(i.perWeek, 1)), areaId: i.areaId, startDate: i.startDate, archived: false, updatedAt: c.now,
  };
  return { ...d, habits: [...d.habits, h] };
}
export function logHabit(d: AppData, habitId: string, date: string, value: number, c: Ctx): AppData {
  if (!DATE.test(date) || !d.habits.some((h) => h.id === habitId)) return d;
  const id = `${habitId}|${date}`;
  const log: Log = { id, habitId, date, value: int(value), updatedAt: c.now };
  const rest = d.logs.filter((l) => l.id !== id);
  return { ...d, logs: [...rest, log], tombstones: d.tombstones.filter((t) => t.id !== id) };
}
export const resetWithout = (d: AppData, id: string, today: string, c: Ctx): AppData => ({
  ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, startDate: today, updatedAt: c.now } : h)),
});
export function deleteHabit(d: AppData, id: string, c: Ctx): AppData {
  const logIds = d.logs.filter((l) => l.habitId === id).map((l) => l.id);
  return tomb({ ...d, habits: d.habits.filter((h) => h.id !== id), logs: d.logs.filter((l) => l.habitId !== id) }, [id, ...logIds], c);
}

// ---- goals
export function createGoal(d: AppData, i: { title: string; areaId: string | null; year: number; target: number }, c: Ctx): AppData {
  const title = i.title.trim().slice(0, 160);
  const sameYear = d.goals.filter((g) => g.year === i.year);
  if (!title || sameYear.length >= MAX_GOALS_PER_YEAR) return d;
  const g: Goal = { id: c.uid(), title, areaId: i.areaId, year: i.year, target: Math.max(1, i.target || 100), progress: 0, rank: sameYear.length, updatedAt: c.now };
  return { ...d, goals: [...d.goals, g] };
}
export const updateGoalProgress = (d: AppData, id: string, progress: number, c: Ctx): AppData => ({
  ...d, goals: d.goals.map((g) => (g.id === id ? { ...g, progress: clampProgress(progress, g.target), updatedAt: c.now } : g)),
});
export const reorderGoals = (d: AppData, ids: string[], c: Ctx): AppData => ({
  ...d, goals: d.goals.map((g) => (ids.includes(g.id) ? { ...g, rank: ids.indexOf(g.id), updatedAt: c.now } : g)),
});
export const deleteGoal = (d: AppData, id: string, c: Ctx): AppData =>
  tomb({ ...d, goals: d.goals.filter((g) => g.id !== id) }, [id], c);

// ---- areas
export function createArea(d: AppData, i: { name: string; color: string }, c: Ctx): AppData {
  const name = i.name.trim().slice(0, 40);
  if (!name) return d;
  return { ...d, areas: [...d.areas, { id: c.uid(), name, color: i.color, position: d.areas.length, updatedAt: c.now }] };
}
export function renameArea(d: AppData, id: string, name: string, c: Ctx): AppData {
  const n = name.trim().slice(0, 40);
  if (!n) return d;
  return { ...d, areas: d.areas.map((a) => (a.id === id ? { ...a, name: n, updatedAt: c.now } : a)) };
}
export function deleteArea(d: AppData, id: string, c: Ctx): AppData {
  const detach = <T extends { areaId: string | null; updatedAt: number }>(x: T): T => (x.areaId === id ? { ...x, areaId: null, updatedAt: c.now } : x);
  return tomb({
    ...d, areas: d.areas.filter((a) => a.id !== id),
    tasks: d.tasks.map(detach), habits: d.habits.map(detach), goals: d.goals.map(detach),
  }, [id], c);
}

// ---- profile
export function updateProfile(d: AppData, p: { displayName: string; tz: string; theme: Theme; perfMode: Perf }, c: Ctx): AppData {
  let tz = d.profile.tz;
  try { new Intl.DateTimeFormat("en", { timeZone: p.tz }); tz = p.tz; } catch { /* keep old */ }
  return { ...d, profile: { displayName: p.displayName.trim().slice(0, 80), tz, theme: p.theme, perfMode: p.perfMode, updatedAt: c.now } };
}

// ---- wipe / import validation
/** Hapus semua tugas, kebiasaan, log, tujuan (penghapusan ikut tersinkron lewat tombstone). Area & profil dipertahankan. */
export function wipe(d: AppData, c: Ctx): AppData {
  const ids = [...d.tasks, ...d.habits, ...d.logs, ...d.goals].map((x) => x.id);
  const stones = new Map<string, number>();
  d.tombstones.forEach((t) => stones.set(t.id, t.deletedAt));
  ids.forEach((id) => stones.set(id, c.now));
  return {
    ...d,
    tasks: [], habits: [], logs: [], goals: [],
    tombstones: [...stones.entries()].map(([id, deletedAt]) => ({ id, deletedAt })),
  };
}

/** Pemulihan eksplisit dari cadangan: semua item bertanda "terbaru" agar menang atas tombstone. Profil lokal tidak ditimpa. */
export function reviveAll(d: AppData, c: Ctx): AppData {
  const up = <T extends { updatedAt: number }>(l: T[]) => l.map((x) => ({ ...x, updatedAt: c.now }));
  return { ...d, areas: up(d.areas), tasks: up(d.tasks), habits: up(d.habits), logs: up(d.logs), goals: up(d.goals), tombstones: [] };
}

export function parseAppData(text: string): AppData {
  let v: unknown;
  try { v = JSON.parse(text); } catch { throw new Error("Bukan file JSON yang valid."); }
  const d = v as Partial<AppData> | null;
  if (!d || d.version !== 1 || !d.profile || !Array.isArray(d.areas) || !Array.isArray(d.tasks) || !Array.isArray(d.habits) ||
      !Array.isArray(d.logs) || !Array.isArray(d.goals) || !Array.isArray(d.tombstones)) {
    throw new Error("Format data tidak dikenali.");
  }
  return d as AppData;
}
