import { addDays, clock, fromEpochDay, toEpochDay, weekStart } from "@/domain/dates";
import { areaScores } from "@/domain/lifeBalance";
import { doneDates, rate7d, weekDates } from "@/domain/habits";
import { currentStreak, daysWithout } from "@/domain/streak";
import { SLOTS } from "@/domain/dashboard";
import { buildDailyScores, trend, heatmapCells, atRiskHabits, average, energyLink, successRate } from "@/domain/insights";
import { dayScore, type ScoreItem } from "@/domain/score";
import type { AppData, Log, Slot, Task } from "./model";

/** Indeks daftar menurut satu kunci. Dibuat sekali per versi data, supaya data bertahun-tahun tetap ringan. */
function indexBy<T extends object>(keyOf: (x: T) => string) {
  const cache = new WeakMap<T[], Map<string, T[]>>();
  const none: T[] = [];
  return (list: T[], key: string): T[] => {
    let by = cache.get(list);
    if (!by) {
      by = new Map();
      for (const x of list) { const k = keyOf(x), l = by.get(k); if (l) l.push(x); else by.set(k, [x]); }
      cache.set(list, by);
    }
    return by.get(key) ?? none;
  };
}
const logsByHabit = indexBy<Log>((l) => l.habitId), logsByDate = indexBy<Log>((l) => l.date), tasksByDate = indexBy<Task>((t) => t.date);
const logsOf = (d: AppData, habitId: string) => logsByHabit(d.logs, habitId);
const doneCache = new WeakMap<Log[], { target: number; dates: string[] }>();
/** Tanggal selesai satu kebiasaan, dihitung sekali per versi data. */
function doneOf(d: AppData, h: { id: string; target: number }): string[] {
  const logs = logsOf(d, h.id), hit = doneCache.get(logs);
  if (hit?.target === h.target) return hit.dates;
  const dates = doneDates(logs, h.target);
  doneCache.set(logs, { target: h.target, dates });
  return dates;
}

export function selectToday(d: AppData, today: string) {
  const tasks = tasksByDate(d.tasks, today);
  const logOf = new Map(logsByDate(d.logs, today).map((l) => [l.habitId, l.value]));
  const extraItems: ScoreItem[] = d.habits
    .filter((h) => !h.archived && h.kind !== "without" && h.cadence === "daily" && h.startDate <= today)
    .map((h) => ({ done: (logOf.get(h.id) ?? 0) >= h.target, weight: 1 }));
  return { tasks, extraItems };
}

/** Tugas hari lalu yang belum selesai, terbaru dulu. Lebih dari 14 hari dianggap sudah tidak relevan. */
export const OVERDUE_DAYS = 14;
export function selectOverdue(d: AppData, today: string) {
  const from = addDays(today, -OVERDUE_DAYS);
  return d.tasks.filter((t) => !t.done && t.date < today && t.date >= from).sort((a, b) => b.date.localeCompare(a.date));
}

/** Keadaan kebiasaan pada `date`: nilai hari itu, pekan yang memuatnya, dan rangkaian sampai hari itu. */
function dayHabits(d: AppData, date: string) {
  const week = weekDates(date);
  const values = new Map(logsByDate(d.logs, date).map((l) => [l.habitId, l.value]));
  return d.habits.filter((h) => !h.archived && h.startDate <= date).map((h) => {
    const done = doneOf(d, h).filter((x) => x <= date);
    const set = new Set(done);
    const cadence = h.cadence === "weekly" ? ({ type: "weekly", perWeek: h.perWeek } as const) : ({ type: "daily" } as const);
    return {
      id: h.id, name: h.name, kind: h.kind, target: h.target, cadence: h.cadence, perWeek: h.perWeek,
      value: values.get(h.id) ?? 0,
      done: set.has(date),
      weekDone: week.map((x) => set.has(x)),
      streak: h.kind === "without" ? daysWithout(h.startDate, date) : currentStreak(done, date, cadence),
    };
  });
}

export type DayHabit = ReturnType<typeof dayHabits>[number];

/** Satu hari apa pun: lampau untuk mencatat susulan, depan untuk merencanakan (hanya tugas). */
export function selectDay(d: AppData, date: string, today: string) {
  const { tasks, extraItems } = selectToday(d, date);
  const future = date > today;
  const items = [...tasks, ...(future ? [] : extraItems)];
  return { tasks, habits: future ? [] : dayHabits(d, date), score: dayScore(items), done: items.filter((i) => i.done).length, total: items.length };
}
export type Day = ReturnType<typeof selectDay>;

export function selectHabits(d: AppData) {
  return d.habits
    .filter((h) => !h.archived)
    .map((h) => ({
      id: h.id, name: h.name, kind: h.kind, target: h.target, cadence: h.cadence, perWeek: h.perWeek, startDate: h.startDate, areaId: h.areaId,
      logs: logsOf(d, h.id).map((l) => ({ date: l.date, value: l.value })),
    }));
}

export const selectGoals = (d: AppData, year: number) =>
  d.goals.filter((g) => g.year === year).sort((a, b) => a.rank - b.rank);

export function selectBalance(d: AppData, today: string) {
  const year = Number(today.slice(0, 4));
  const scores = areaScores(
    d.goals.filter((g) => g.year === year && g.areaId).map((g) => ({ areaId: g.areaId!, progress: (g.progress / g.target) * 100 })),
    d.habits.filter((h) => !h.archived && h.areaId && h.kind !== "without")
      .map((h) => ({ areaId: h.areaId!, rate7d: rate7d(doneOf(d, h), today) })),
  );
  return { areas: [...d.areas].sort((a, b) => a.position - b.position), scores };
}

/** Hari yang punya sesuatu untuk dinilai. Tanpa saringan ini hari kosong terlihat seperti gagal 0%. */
function scorable(d: AppData): (date: string) => boolean {
  const taskDays = new Set(d.tasks.map((t) => t.date));
  const first = d.habits.filter((h) => !h.archived && h.kind !== "without" && h.cadence === "daily").map((h) => h.startDate).sort()[0];
  return (date) => taskDays.has(date) || (first !== undefined && first <= date);
}

const RATE_DAYS = 30;

export function selectInsights(d: AppData, today: string) {
  const since = addDays(today, -26 * 7);
  const dates = Array.from({ length: 26 * 7 }, (_, i) => addDays(since, i + 1));
  const active = d.habits.filter((h) => !h.archived);
  const scores = buildDailyScores(
    dates.filter(scorable(d)),
    d.tasks,
    active.map((h) => ({ id: h.id, kind: h.kind, cadence: h.cadence, target: h.target, startDate: h.startDate })),
    d.logs.filter((l) => l.date > since).map((l) => ({ habit_id: l.habitId, date: l.date, value: l.value })),
  );
  const tracked = active.filter((h) => h.kind !== "without").map((h) => ({
    id: h.id, name: h.name,
    doneDates: doneOf(d, h),
    cadence: h.cadence === "weekly" ? ({ type: "weekly", perWeek: h.perWeek } as const) : ({ type: "daily" } as const),
  }));
  const risk = new Set(atRiskHabits(tracked, today));
  const scoreOf = new Map(scores.map((s) => [s.date, s.score]));
  const rates = active.filter((h) => h.kind !== "without" && h.startDate <= today).map((h) => {
    const from = [addDays(today, 1 - RATE_DAYS), h.startDate].sort()[1];
    const days = toEpochDay(today) - toEpochDay(from) + 1;
    const done = tracked.find((t) => t.id === h.id)!.doneDates.filter((x) => x >= from && x <= today).length;
    return { id: h.id, name: h.name, done, rate: successRate(done, days, h.cadence === "weekly" ? h.perWeek : null) };
  }).sort((a, b) => b.rate - a.rate);
  return {
    rates,
    // hari ini belum selesai, jadi skornya belum adil untuk dibandingkan
    energy: energyLink(d.checkins.flatMap((c) => (c.energy !== null && c.date < today && scoreOf.has(c.date) ? [{ energy: c.energy, score: scoreOf.get(c.date)! }] : []))),
    week: trend(scores, 7, today),
    month: trend(scores, 30, today),
    cells: heatmapCells(scores, 26, today),
    attention: tracked.filter((h) => risk.has(h.id)).map((h) => ({ id: h.id, name: h.name, streak: currentStreak(h.doneDates, today, h.cadence), unit: h.cadence.type === "weekly" ? "pekan" : "hari" })),
  };
}

/** Catatan harian yang layak dibaca ulang, terbaru dulu. */
export const selectJournal = (d: AppData) =>
  d.checkins.filter((c) => c.note || c.mood !== null).sort((a, b) => b.date.localeCompare(a.date));

// ---- tampilan perencana (Ref 4)

/** Barang yang ikut dinilai pada satu hari. Batu, area, dan persen memakai daftar yang sama supaya angkanya selalu cocok. */
function scoredItems(d: AppData, date: string, today: string) {
  const values = new Map(logsByDate(d.logs, date).map((l) => [l.habitId, l.value]));
  const daily = date > today ? [] : d.habits.filter((h) => !h.archived && h.kind !== "without" && h.cadence === "daily" && h.startDate <= date);
  return [
    ...tasksByDate(d.tasks, date).map((t) => ({ id: t.id, title: t.title, done: t.done, areaId: t.areaId, note: t.time ? clock(t.time) : "", kind: t.time ? "schedule" as const : "tasks" as const })),
    ...daily.map((h) => {
      const value = values.get(h.id) ?? 0, counter = h.kind === "counter";
      return { id: h.id, title: h.name, done: value >= h.target, areaId: h.areaId, note: counter ? `${value}/${h.target}` : "", kind: counter ? "trackers" as const : "habits" as const };
    }),
  ];
}

export const STONES = [
  { key: "habits", label: "Kebiasaan" }, { key: "trackers", label: "Pelacak" }, { key: "tasks", label: "Tugas" }, { key: "schedule", label: "Jadwal" },
] as const;

export function selectStones(d: AppData, date: string, today: string) {
  const items = scoredItems(d, date, today);
  return STONES.map((s) => {
    const mine = items.filter((i) => i.kind === s.key);
    return { ...s, done: mine.filter((i) => i.done).length, total: mine.length };
  });
}
export type Stone = ReturnType<typeof selectStones>[number];

export function selectAreasDay(d: AppData, date: string, today: string) {
  const items = scoredItems(d, date, today);
  const known = new Set(d.areas.map((a) => a.id));
  const areas = [...[...d.areas].sort((a, b) => a.position - b.position), { id: null, name: "Tanpa area", color: null }];
  return areas.map((a) => {
    const mine = items.filter((i) => (i.areaId && known.has(i.areaId) ? i.areaId : null) === a.id);
    const done = mine.filter((i) => i.done).length;
    return {
      id: a.id, name: a.name, color: a.color, done, total: mine.length, pct: mine.length ? Math.round((done / mine.length) * 100) : 0,
      items: mine.map(({ id, title, done, note }) => ({ id, title, done, note })),
    };
  }).filter((a) => a.total > 0);
}
export type AreaDay = ReturnType<typeof selectAreasDay>[number];

/** Skor satu hari, atau null bila tidak ada yang dinilai atau harinya belum tiba. */
function scoreOn(d: AppData, date: string, today: string): number | null {
  if (date > today) return null;
  const { tasks, extraItems } = selectToday(d, date);
  return tasks.length + extraItems.length ? dayScore([...tasks, ...extraItems]) : null;
}

export const selectWeekStrip = (d: AppData, date: string, today: string) =>
  weekDates(date).map((x) => ({ date: x, score: scoreOn(d, x, today) }));

const byTime = (a: { time?: string | null }, b: { time?: string | null }) => (a.time ?? "99").localeCompare(b.time ?? "99");
/** Urutan jadwal: waktu hari, lalu jam; tugas tanpa jam di akhir waktu harinya. */
export const sortSchedule = <T extends { slot: Slot; time?: string | null }>(tasks: T[]): T[] => {
  const order = SLOTS.map((s) => s.v);
  return [...tasks].sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot) || byTime(a, b));
};

export function selectUpcoming(d: AppData, date: string) {
  const end = addDays(date, 7);
  return d.tasks.filter((t) => !t.done && t.date > date && t.date <= end).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
}

export function selectMonth(d: AppData, month: string, today: string) {
  const first = `${month}-01`;
  const start = fromEpochDay(weekStart(first));
  const last = addDays(`${addDays(first, 31).slice(0, 7)}-01`, -1);
  const size = Math.ceil((toEpochDay(last) - toEpochDay(start) + 1) / 7) * 7;
  const notes = new Set(d.checkins.filter((x) => x.note).map((x) => x.date));
  const cells = Array.from({ length: size }, (_, i) => {
    const date = addDays(start, i);
    return { date, inMonth: date.startsWith(month), score: scoreOn(d, date, today), tasks: sortSchedule(tasksByDate(d.tasks, date)), note: notes.has(date) };
  });
  const mine = cells.filter((x) => x.inMonth);
  return {
    cells,
    summary: {
      average: average(mine.map((x) => x.score)), fullDays: mine.filter((x) => x.score === 100).length,
      tasksDone: mine.reduce((n, x) => n + x.tasks.filter((t) => t.done).length, 0), notes: mine.filter((x) => x.note).length,
    },
  };
}
export type MonthCell = ReturnType<typeof selectMonth>["cells"][number];

export const selectWeekTable = (d: AppData, date: string, today: string) =>
  dayHabits(d, weekDates(date)[6]).filter((h) => h.kind !== "without").map((h) => {
    const habit = d.habits.find((x) => x.id === h.id)!;
    const until = weekDates(date)[6] < today ? weekDates(date)[6] : today;
    const cadence = h.cadence === "weekly" ? ({ type: "weekly", perWeek: h.perWeek } as const) : ({ type: "daily" } as const);
    return { id: h.id, name: h.name, kind: h.kind, target: h.target, cadence: h.cadence, areaId: habit.areaId, days: h.weekDone, goal: h.cadence === "weekly" ? h.perWeek : 7,
      streak: currentStreak(doneOf(d, h), until, cadence) };
  });

/** Ringkasan 7 hari terakhir untuk kepala halaman Insight. */
export function selectWeekSummary(d: AppData, today: string) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const acc = new Map<string | null, { id: string | null; name: string; color: string | null; done: number }>();
  for (const date of dates) for (const a of selectAreasDay(d, date, today)) {
    const cur = acc.get(a.id) ?? { id: a.id, name: a.name, color: a.color, done: 0 };
    acc.set(a.id, { ...cur, done: cur.done + a.done });
  }
  const order = new Map(d.areas.map((a) => [a.id, a.position]));
  const areas = [...acc.values()].filter((a) => a.done > 0).sort((a, b) => (a.id ? order.get(a.id)! : 99) - (b.id ? order.get(b.id)! : 99));
  const scores = dates.map((x) => scoreOn(d, x, today));
  const best = dayHabits(d, today).filter((h) => h.kind !== "without" && h.streak > 0).sort((a, b) => b.streak - a.streak)[0];
  const energy = new Map(d.checkins.map((c) => [c.date, c.energy]));
  return {
    average: average(scores), fullDays: scores.filter((s) => s === 100).length, areas, done: areas.reduce((n, a) => n + a.done, 0),
    best: best ? { name: best.name, streak: best.streak, unit: best.cadence === "weekly" ? "pekan" : "hari" } : null,
    energy: average(dates.map((x) => energy.get(x) ?? null)),
  };
}
