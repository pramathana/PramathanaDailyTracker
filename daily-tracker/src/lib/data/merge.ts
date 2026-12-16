import type { AppData, Tombstone } from "./model";

type Item = { id: string; updatedAt: number };

function mergeList<T extends Item>(a: T[], b: T[], tombs: Map<string, number>): T[] {
  const byId = new Map<string, T>();
  for (const x of [...a, ...b]) {
    const cur = byId.get(x.id);
    if (!cur || x.updatedAt > cur.updatedAt) byId.set(x.id, x);
  }
  return [...byId.values()].filter((x) => {
    const gone = tombs.get(x.id);
    return gone === undefined || x.updatedAt > gone; // newer edit revives
  });
}

/** Deterministic, idempotent, commutative merge of two snapshots (per-item last-writer-wins). */
export function mergeData(a: AppData, b: AppData): AppData {
  const tombs = new Map<string, number>();
  for (const t of [...a.tombstones, ...b.tombstones]) tombs.set(t.id, Math.max(tombs.get(t.id) ?? 0, t.deletedAt));

  const areas = mergeList(a.areas, b.areas, tombs);
  const tasks = mergeList(a.tasks, b.tasks, tombs);
  const habits = mergeList(a.habits, b.habits, tombs);
  const logs = mergeList(a.logs, b.logs, tombs);
  const goals = mergeList(a.goals, b.goals, tombs);

  const alive = new Set([...areas, ...tasks, ...habits, ...logs, ...goals].map((x) => x.id));
  const tombstones: Tombstone[] = [...tombs.entries()]
    .filter(([id]) => !alive.has(id))
    .map(([id, deletedAt]) => ({ id, deletedAt }))
    .sort((x, y) => x.id.localeCompare(y.id));

  const byId = <T extends Item>(l: T[]) => [...l].sort((x, y) => x.id.localeCompare(y.id));
  return {
    version: 1,
    profile: pickProfile(a.profile, b.profile),
    areas: [...areas].sort((x, y) => x.position - y.position || x.id.localeCompare(y.id)),
    tasks: byId(tasks), habits: byId(habits), logs: byId(logs), goals: byId(goals), tombstones,
  };
}

function pickProfile(a: AppData["profile"], b: AppData["profile"]) {
  if (b.updatedAt !== a.updatedAt) return b.updatedAt > a.updatedAt ? b : a;
  return JSON.stringify(b) > JSON.stringify(a) ? b : a; // deterministic tie-break
}
