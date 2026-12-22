import type { AppData, Area, Tombstone } from "./model";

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

/**
 * Tiap perangkat baru membuat 6 area bawaan dengan id acak, jadi area bernama sama digabung.
 * Id terkecil yang dipertahankan supaya semua perangkat memilih area yang sama.
 */
function dedupeAreas(areas: Area[]): { areas: Area[]; keep: (id: string | null) => string | null } {
  const key = (a: Area) => a.name.trim().toLowerCase();
  const winner = new Map<string, string>();
  for (const a of areas) {
    const cur = winner.get(key(a));
    if (cur === undefined || a.id < cur) winner.set(key(a), a.id);
  }
  const alias = new Map(areas.map((a) => [a.id, winner.get(key(a))!]));
  return { areas: areas.filter((a) => winner.get(key(a)) === a.id), keep: (id) => (id === null ? null : alias.get(id) ?? id) };
}

/** Deterministic, idempotent, commutative merge of two snapshots (per-item last-writer-wins). */
export function mergeData(a: AppData, b: AppData): AppData {
  const tombs = new Map<string, number>();
  for (const t of [...a.tombstones, ...b.tombstones]) tombs.set(t.id, Math.max(tombs.get(t.id) ?? 0, t.deletedAt));

  const { areas, keep } = dedupeAreas(mergeList(a.areas, b.areas, tombs));
  const relink = <T extends { areaId: string | null }>(l: T[]) => l.map((x) => (keep(x.areaId) === x.areaId ? x : { ...x, areaId: keep(x.areaId) }));
  const tasks = relink(mergeList(a.tasks, b.tasks, tombs));
  const habits = relink(mergeList(a.habits, b.habits, tombs));
  const logs = mergeList(a.logs, b.logs, tombs);
  const goals = relink(mergeList(a.goals, b.goals, tombs));
  const checkins = mergeList(a.checkins, b.checkins, tombs);

  const alive = new Set([...areas, ...tasks, ...habits, ...logs, ...goals, ...checkins].map((x) => x.id));
  const tombstones: Tombstone[] = [...tombs.entries()]
    .filter(([id]) => !alive.has(id))
    .map(([id, deletedAt]) => ({ id, deletedAt }))
    .sort((x, y) => x.id.localeCompare(y.id));

  const byId = <T extends Item>(l: T[]) => [...l].sort((x, y) => x.id.localeCompare(y.id));
  return {
    version: 1,
    profile: pickProfile(a.profile, b.profile),
    areas: [...areas].sort((x, y) => x.position - y.position || x.id.localeCompare(y.id)),
    tasks: byId(tasks), habits: byId(habits), logs: byId(logs), goals: byId(goals), checkins: byId(checkins), tombstones,
  };
}

function pickProfile(a: AppData["profile"], b: AppData["profile"]) {
  if (b.updatedAt !== a.updatedAt) return b.updatedAt > a.updatedAt ? b : a;
  return JSON.stringify(b) > JSON.stringify(a) ? b : a; // deterministic tie-break
}
