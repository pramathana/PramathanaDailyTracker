import { clampProgress, MAX_GOALS_PER_YEAR } from "@/domain/goals";
import { slotOf } from "@/domain/dashboard";

export type Slot = "morning" | "afternoon" | "evening";
export type Kind = "check" | "counter" | "without";
export type Cadence = "daily" | "weekly";
export type Theme = "light" | "dark" | "auto";
export type Perf = "auto" | "lite" | "full";

/** `time` ("HH:MM") opsional; bila ada, `slot` selalu mengikutinya. File lama tidak punya kolom ini. */
export type Task = { id: string; title: string; slot: Slot; time?: string | null; date: string; done: boolean; weight: number; areaId: string | null; updatedAt: number };
export type Habit = { id: string; name: string; kind: Kind; target: number; cadence: Cadence; perWeek: number; areaId: string | null; startDate: string; archived: boolean; updatedAt: number };
export type Log = { id: string; habitId: string; date: string; value: number; updatedAt: number };
export type Goal = { id: string; title: string; areaId: string | null; year: number; target: number; progress: number; rank: number; updatedAt: number };
export type Area = { id: string; name: string; color: string; position: number; updatedAt: number; /** Diganti sendiri oleh pengguna. */ renamed?: boolean };
/** Cek diri harian. Satu entri per tanggal; id = `checkin|<tanggal>` supaya dua perangkat tidak membuat entri ganda. */
export type Checkin = { id: string; date: string; energy: number | null; mood: number | null; note: string; updatedAt: number };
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
  checkins: Checkin[];
  tombstones: Tombstone[];
};

export type Ctx = { now: number; uid: () => string };
/** Id diawali waktu dibuat (base36) supaya urutan daftar tetap sama setelah digabung, yang mengurutkan menurut id. */
export const defaultCtx = (): Ctx => {
  const now = Date.now();
  return { now, uid: () => `${now.toString(36)}-${crypto.randomUUID()}` };
};

const DEFAULT_AREAS: [string, string][] = [
  ["Kesehatan", "#1787c4"], ["Pikiran", "#d0692f"], ["Keuangan", "#129a86"],
  ["Pekerjaan", "#a95fd0"], ["Cinta", "#a08a1a"], ["Keluarga", "#d9557a"],
];
/** Nama bawaan sebelum 22 Des 2026. */
const OLD_AREAS = new Map(["Health", "Mind", "Money", "Work", "Love", "Family"].map((en, i) => [en, DEFAULT_AREAS[i][0]]));

export function emptyData(tz: string, c: Ctx = defaultCtx()): AppData {
  return {
    version: 1,
    profile: { displayName: "", tz, theme: "auto", perfMode: "auto", updatedAt: c.now },
    areas: DEFAULT_AREAS.map(([name, color], position) => ({ id: c.uid(), name, color, position, updatedAt: c.now })),
    tasks: [], habits: [], logs: [], goals: [], checkins: [], tombstones: [],
  };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const slotAt = (time: string): Slot => slotOf(Number(time.slice(0, 2)));
const SLOTS: Slot[] = ["morning", "afternoon", "evening"];
const int = (n: number, min = 0) => Math.max(min, Math.floor(Number.isFinite(n) ? n : min));
const tomb = (d: AppData, ids: string[], c: Ctx): AppData => ({
  ...d, tombstones: [...d.tombstones.filter((t) => !ids.includes(t.id)), ...ids.map((id) => ({ id, deletedAt: c.now }))],
});

// ---- tasks
export function addTask(d: AppData, i: { title: string; slot: Slot; date: string; time?: string | null; weight?: number; areaId?: string | null }, c: Ctx): AppData {
  const title = i.title.trim().slice(0, 200);
  if (!title || !SLOTS.includes(i.slot)) return d;
  const time = i.time && TIME.test(i.time) ? i.time : null;
  const t: Task = { id: c.uid(), title, slot: time ? slotAt(time) : i.slot, time, date: i.date, done: false, weight: int(i.weight ?? 1), areaId: i.areaId ?? null, updatedAt: c.now };
  return { ...d, tasks: [...d.tasks, t] };
}
export const toggleTask = (d: AppData, id: string, done: boolean, c: Ctx): AppData => ({
  ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done, updatedAt: c.now } : t)),
});
export const deleteTask = (d: AppData, id: string, c: Ctx): AppData =>
  tomb({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }, [id], c);

export type TaskPatch = Partial<Pick<Task, "title" | "slot" | "date" | "time" | "areaId">>;
export function updateTask(d: AppData, id: string, p: TaskPatch, c: Ctx): AppData {
  const title = p.title?.trim().slice(0, 200);
  if (title === "" || (p.date !== undefined && !DATE.test(p.date)) || (p.slot !== undefined && !SLOTS.includes(p.slot)) || (p.time && !TIME.test(p.time))) return d;
  const patch: TaskPatch = { ...p, ...(title === undefined ? {} : { title }), ...(p.time ? { slot: slotAt(p.time) } : {}) };
  return { ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: c.now } : t)) };
}
export const moveTasks = (d: AppData, ids: string[], date: string, c: Ctx): AppData =>
  !DATE.test(date) || ids.length === 0 ? d : { ...d, tasks: d.tasks.map((t) => (ids.includes(t.id) ? { ...t, date, updatedAt: c.now } : t)) };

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
export type HabitPatch = Partial<Pick<Habit, "name" | "target" | "cadence" | "perWeek" | "areaId">>;
/** Jenis kebiasaan tidak bisa diubah karena arti catatan lamanya ikut berubah. */
export function updateHabit(d: AppData, id: string, p: HabitPatch, c: Ctx): AppData {
  const name = p.name?.trim().slice(0, 120);
  if (name === "") return d;
  return {
    ...d, habits: d.habits.map((h) => {
      if (h.id !== id) return h;
      const n = { ...h, ...p, name: name ?? h.name, updatedAt: c.now };
      return { ...n, target: int(n.target, 1), perWeek: Math.min(7, int(n.perWeek, 1)) };
    }),
  };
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
export type GoalPatch = Partial<Pick<Goal, "title" | "target" | "areaId">>;
export function updateGoal(d: AppData, id: string, p: GoalPatch, c: Ctx): AppData {
  const title = p.title?.trim().slice(0, 160);
  if (title === "") return d;
  return {
    ...d, goals: d.goals.map((g) => {
      if (g.id !== id) return g;
      const target = Math.max(1, p.target || g.target);
      return { ...g, ...p, title: title ?? g.title, target, progress: clampProgress(g.progress, target), updatedAt: c.now };
    }),
  };
}
export const updateGoalProgress = (d: AppData, id: string, progress: number, c: Ctx): AppData => ({
  ...d, goals: d.goals.map((g) => (g.id === id ? { ...g, progress: clampProgress(progress, g.target), updatedAt: c.now } : g)),
});
export const reorderGoals = (d: AppData, ids: string[], c: Ctx): AppData => ({
  ...d, goals: d.goals.map((g) => (ids.includes(g.id) ? { ...g, rank: ids.indexOf(g.id), updatedAt: c.now } : g)),
});
export const deleteGoal = (d: AppData, id: string, c: Ctx): AppData =>
  tomb({ ...d, goals: d.goals.filter((g) => g.id !== id) }, [id], c);

// ---- checkins
export const MAX_NOTE = 2000;
const between = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number.isFinite(n) ? n : min)));
export function setCheckin(d: AppData, date: string, patch: Partial<Pick<Checkin, "energy" | "mood" | "note">>, c: Ctx): AppData {
  if (!DATE.test(date)) return d;
  const id = `checkin|${date}`;
  const old = d.checkins.find((x) => x.id === id) ?? { id, date, energy: null, mood: null, note: "", updatedAt: 0 };
  const next: Checkin = { ...old, ...patch, updatedAt: c.now };
  if (next.energy !== null) next.energy = between(next.energy, 0, 100);
  if (next.mood !== null) next.mood = between(next.mood, 1, 5);
  next.note = next.note.slice(0, MAX_NOTE);
  return { ...d, checkins: [...d.checkins.filter((x) => x.id !== id), next], tombstones: d.tombstones.filter((t) => t.id !== id) };
}

// ---- areas
export function createArea(d: AppData, i: { name: string; color: string }, c: Ctx): AppData {
  const name = i.name.trim().slice(0, 40);
  if (!name) return d;
  return { ...d, areas: [...d.areas, { id: c.uid(), name, color: i.color, position: d.areas.length, updatedAt: c.now }] };
}
export function renameArea(d: AppData, id: string, name: string, c: Ctx): AppData {
  const n = name.trim().slice(0, 40);
  if (!n) return d;
  return { ...d, areas: d.areas.map((a) => (a.id === id ? { ...a, name: n, renamed: true, updatedAt: c.now } : a)) };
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

// ---- urungkan
const LISTS = ["areas", "tasks", "habits", "logs", "goals", "checkins"] as const;
/**
 * Batalkan perubahan `before` → `after` pada data sekarang. Hanya item yang tersentuh perubahan itu yang dikembalikan;
 * item yang sudah diubah lagi sesudahnya dibiarkan. Item yang kembali diberi waktu baru agar menang atas tombstone yang telanjur tersinkron.
 */
export function undoChange(d: AppData, before: AppData, after: AppData, c: Ctx): AppData {
  const now = Math.max(c.now, ...d.tombstones.map((t) => t.deletedAt + 1));
  const revived = new Set<string>();
  const restore = <T extends { id: string; updatedAt: number }>(cur: T[], was: T[], then: T[]): T[] => {
    const curBy = new Map(cur.map((x) => [x.id, x]));
    const thenBy = new Map(then.map((x) => [x.id, x]));
    const known = new Set(was.map((x) => x.id));
    const kept = was.flatMap((b) => {
      const a = thenBy.get(b.id), x = curBy.get(b.id);
      if (a === b) return x ? [x] : [];
      if (a ? x?.updatedAt !== a.updatedAt : x !== undefined) return x ? [x] : [];
      revived.add(b.id);
      return [{ ...b, updatedAt: now }];
    });
    return [...kept, ...cur.filter((x) => !known.has(x.id))];
  };
  const next = { ...d } as AppData;
  for (const k of LISTS) (next[k] as unknown) = restore(d[k] as { id: string; updatedAt: number }[], before[k], after[k]);
  return { ...next, tombstones: d.tombstones.filter((t) => !revived.has(t.id)) };
}

// ---- wipe / import validation
/** Hapus semua tugas, kebiasaan, log, tujuan (penghapusan ikut tersinkron lewat tombstone). Area & profil dipertahankan. */
export function wipe(d: AppData, c: Ctx): AppData {
  const ids = [...d.tasks, ...d.habits, ...d.logs, ...d.goals, ...d.checkins].map((x) => x.id);
  const stones = new Map<string, number>();
  d.tombstones.forEach((t) => stones.set(t.id, t.deletedAt));
  ids.forEach((id) => stones.set(id, c.now));
  return {
    ...d,
    tasks: [], habits: [], logs: [], goals: [], checkins: [],
    tombstones: [...stones.entries()].map(([id, deletedAt]) => ({ id, deletedAt })),
  };
}

/** Pemulihan eksplisit dari cadangan: semua item bertanda "terbaru" agar menang atas tombstone. Profil lokal tidak ditimpa. */
export function reviveAll(d: AppData, c: Ctx): AppData {
  const up = <T extends { updatedAt: number }>(l: T[]) => l.map((x) => ({ ...x, updatedAt: c.now }));
  return { ...d, areas: up(d.areas), tasks: up(d.tasks), habits: up(d.habits), logs: up(d.logs), goals: up(d.goals), checkins: up(d.checkins), tombstones: [] };
}

export function parseAppData(text: string): AppData {
  let v: unknown;
  try { v = JSON.parse(text); } catch { throw new Error("Bukan file JSON yang valid."); }
  const d = v as Partial<AppData> | null;
  if (!d || d.version !== 1 || !d.profile || !Array.isArray(d.areas) || !Array.isArray(d.tasks) || !Array.isArray(d.habits) ||
      !Array.isArray(d.logs) || !Array.isArray(d.goals) || !Array.isArray(d.tombstones) ||
      (d.checkins !== undefined && !Array.isArray(d.checkins))) {
    throw new Error("Format data tidak dikenali.");
  }
  // file sebelum 22 Des 2026 belum punya checkins dan memakai nama area bahasa Inggris
  const areas = d.areas.map((a) => (!a.renamed && OLD_AREAS.has(a.name) ? { ...a, name: OLD_AREAS.get(a.name)! } : a));
  return { ...d, areas, checkins: d.checkins ?? [] } as AppData;
}
