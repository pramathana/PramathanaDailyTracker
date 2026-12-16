"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { localDateKey } from "@/domain/dates";
import { setTheme, setPerf } from "@/lib/theme";
import { syncOnce, testConnection, SyncError, type SyncConfig } from "@/lib/sync/github";
import { mergeData } from "./merge";
import * as M from "./model";

export const DATA_KEY = "dt-data";
const SYNC_KEY = "dt-sync";
export const DEFAULT_PATH = "daily-tracker/data.json";

export type SyncStatus = { state: "off" | "idle" | "syncing" | "ok" | "error"; at?: number; message?: string };

function deviceTz() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta"; } catch { return "Asia/Jakarta"; }
}

function load(): M.AppData {
  const raw = localStorage.getItem(DATA_KEY);
  if (!raw) return M.emptyData(deviceTz());
  try {
    return M.parseAppData(raw);
  } catch {
    localStorage.setItem(DATA_KEY + ".corrupt", raw); // simpan cadangan, jangan hilangkan data pengguna
    return M.emptyData(deviceTz());
  }
}
function loadCfg(): SyncConfig | null {
  try {
    const v = JSON.parse(localStorage.getItem(SYNC_KEY) ?? "null") as SyncConfig | null;
    return v && v.token && v.repo ? v : null;
  } catch { return null; }
}

type Actions = {
  addTask: (i: { title: string; slot: M.Slot; weight?: number }) => void;
  toggleTask: (id: string, done: boolean) => void;
  deleteTask: (id: string) => void;
  createHabit: (i: { name: string; kind: M.Kind; target: number; cadence: M.Cadence; perWeek: number; areaId: string | null }) => void;
  logHabit: (id: string, date: string, value: number) => void;
  resetWithout: (id: string) => void;
  deleteHabit: (id: string) => void;
  createGoal: (i: { title: string; areaId: string | null; year: number; target: number }) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  reorderGoals: (ids: string[]) => void;
  deleteGoal: (id: string) => void;
  createArea: (i: { name: string; color: string }) => void;
  renameArea: (id: string, name: string) => void;
  deleteArea: (id: string) => void;
  updateProfile: (p: { displayName: string; tz: string; theme: M.Theme; perfMode: M.Perf }) => void;
};

type Store = {
  ready: boolean;
  data: M.AppData;
  today: string;
  actions: Actions;
  exportJson: () => string;
  importJson: (text: string) => void;
  resetAll: () => void;
  sync: {
    config: SyncConfig | null;
    status: SyncStatus;
    setConfig: (c: SyncConfig | null) => void;
    syncNow: () => Promise<void>;
    test: (c: SyncConfig) => Promise<void>;
  };
};

const Ctx = createContext<Store | null>(null);
export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore harus dipakai di dalam <StoreProvider>");
  return s;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<M.AppData>(() => M.emptyData("Asia/Jakarta"));
  const [config, setCfgState] = useState<SyncConfig | null>(null);
  const [status, setStatus] = useState<SyncStatus>({ state: "off" });
  const [today, setToday] = useState("1970-01-01");
  const dataRef = useRef(data);
  const lastSynced = useRef<string>("");
  const busy = useRef(false);

  // initial load (client only → no hydration mismatch)
  useEffect(() => {
    const d = load();
    dataRef.current = d;
    setData(d);
    const c = loadCfg();
    setCfgState(c);
    setStatus({ state: c ? "idle" : "off" });
    setTheme(d.profile.theme);
    setPerf(d.profile.perfMode);
    setReady(true);
  }, []);

  // "today" follows the profile timezone and rolls over at midnight (also when the tab wakes up)
  useEffect(() => {
    const tick = () => setToday(localDateKey(new Date(), data.profile.tz));
    tick();
    const id = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [data.profile.tz]);

  const commit = useCallback((next: M.AppData) => {
    dataRef.current = next;
    setData(next);
    localStorage.setItem(DATA_KEY, JSON.stringify(next));
  }, []);
  const apply = useCallback((fn: (d: M.AppData, c: M.Ctx) => M.AppData) => {
    const next = fn(dataRef.current, M.defaultCtx());
    if (next !== dataRef.current) commit(next);
  }, [commit]);

  const syncNow = useCallback(async () => {
    const cfg = loadCfg();
    if (!cfg || busy.current) return;
    busy.current = true;
    setStatus((s) => ({ ...s, state: "syncing" }));
    try {
      const merged = await syncOnce(cfg, dataRef.current);
      lastSynced.current = JSON.stringify(merged);
      commit(mergeData(dataRef.current, merged)); // keep edits made while syncing
      setStatus({ state: "ok", at: Date.now() });
    } catch (e) {
      setStatus({ state: "error", at: Date.now(), message: e instanceof SyncError ? e.message : "Sinkron gagal." });
    } finally {
      busy.current = false;
    }
  }, [commit]);

  // sync: on start, after local changes (debounced), when tab regains focus / connection returns
  useEffect(() => {
    if (!ready || !config) return;
    if (JSON.stringify(data) === lastSynced.current) return;
    const id = setTimeout(() => void syncNow(), 4000);
    return () => clearTimeout(id);
  }, [data, ready, config, syncNow]);
  useEffect(() => {
    if (!ready || !config) return;
    const on = () => { if (document.visibilityState !== "hidden") void syncNow(); };
    on();
    document.addEventListener("visibilitychange", on);
    window.addEventListener("online", on);
    return () => { document.removeEventListener("visibilitychange", on); window.removeEventListener("online", on); };
  }, [ready, config, syncNow]);

  const actions = useMemo<Actions>(() => ({
    addTask: (i) => apply((d, c) => M.addTask(d, { ...i, date: localDateKey(new Date(c.now), d.profile.tz) }, c)),
    toggleTask: (id, done) => apply((d, c) => M.toggleTask(d, id, done, c)),
    deleteTask: (id) => apply((d, c) => M.deleteTask(d, id, c)),
    createHabit: (i) => apply((d, c) => M.createHabit(d, { ...i, startDate: localDateKey(new Date(c.now), d.profile.tz) }, c)),
    logHabit: (id, date, v) => apply((d, c) => M.logHabit(d, id, date, v, c)),
    resetWithout: (id) => apply((d, c) => M.resetWithout(d, id, localDateKey(new Date(c.now), d.profile.tz), c)),
    deleteHabit: (id) => apply((d, c) => M.deleteHabit(d, id, c)),
    createGoal: (i) => apply((d, c) => M.createGoal(d, i, c)),
    updateGoalProgress: (id, p) => apply((d, c) => M.updateGoalProgress(d, id, p, c)),
    reorderGoals: (ids) => apply((d, c) => M.reorderGoals(d, ids, c)),
    deleteGoal: (id) => apply((d, c) => M.deleteGoal(d, id, c)),
    createArea: (i) => apply((d, c) => M.createArea(d, i, c)),
    renameArea: (id, n) => apply((d, c) => M.renameArea(d, id, n, c)),
    deleteArea: (id) => apply((d, c) => M.deleteArea(d, id, c)),
    updateProfile: (p) => { apply((d, c) => M.updateProfile(d, p, c)); setTheme(p.theme); setPerf(p.perfMode); },
  }), [apply]);

  const value: Store = {
    ready, data, today, actions,
    exportJson: () => JSON.stringify(dataRef.current, null, 2),
    importJson: (text) => {
      const parsed = M.parseAppData(text);
      const newest = Math.max(Date.now(), ...dataRef.current.tombstones.map((t) => t.deletedAt + 1));
      const incoming = M.reviveAll(parsed, { ...M.defaultCtx(), now: newest });
      commit(mergeData(dataRef.current, incoming));
    },
    resetAll: () => apply((d, c) => M.wipe(d, c)),
    sync: {
      config, status,
      setConfig: (c) => {
        if (c) localStorage.setItem(SYNC_KEY, JSON.stringify(c)); else localStorage.removeItem(SYNC_KEY);
        lastSynced.current = "";
        setCfgState(c);
        setStatus({ state: c ? "idle" : "off" });
      },
      syncNow,
      test: async (c) => { await testConnection(c); },
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
