"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { localDateKey } from "@/domain/dates";
import { setTheme, setPerf } from "@/lib/theme";
import { testConnection, SyncError, type SyncConfig } from "@/lib/sync/github";
import { isGoogle, loadTarget, saveTarget, syncWith, type SyncTarget } from "@/lib/sync/config";
import { goToGoogle, renewQuietly, watchTouch } from "@/lib/sync/googleAuth";
import { mergeData } from "./merge";
import * as M from "./model";

export const DATA_KEY = "dt-data";
const BACKUP_KEY = "dt-last-export";
export const DEFAULT_PATH = "daily-tracker/data.json";

export type SyncStatus = { state: "off" | "idle" | "syncing" | "ok" | "error"; at?: number; message?: string; /** Login Google habis masa berlakunya. */ needsLogin?: boolean; /** Tidak akan pulih sendiri: pengguna harus melakukan sesuatu. */ blocked?: boolean };

const BLOCKING = new Set(["auth", "notfound", "format", "public", "full"]);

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

type Actions = {
  addTask: (i: { title: string; slot: M.Slot; time?: string | null; areaId?: string | null; weight?: number; date?: string }) => void;
  updateTask: (id: string, p: M.TaskPatch) => void;
  moveTasks: (ids: string[], date: string) => void;
  toggleTask: (id: string, done: boolean) => void;
  deleteTask: (id: string) => void;
  createHabit: (i: { name: string; kind: M.Kind; target: number; cadence: M.Cadence; perWeek: number; areaId: string | null }) => void;
  updateHabit: (id: string, p: M.HabitPatch) => void;
  logHabit: (id: string, date: string, value: number) => void;
  resetWithout: (id: string) => void;
  deleteHabit: (id: string) => void;
  createGoal: (i: { title: string; areaId: string | null; year: number; target: number }) => void;
  updateGoal: (id: string, p: M.GoalPatch) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  reorderGoals: (ids: string[]) => void;
  deleteGoal: (id: string) => void;
  setCheckin: (patch: Partial<Pick<M.Checkin, "energy" | "mood" | "note">>, date?: string) => void;
  createArea: (i: { name: string; color: string }) => void;
  renameArea: (id: string, name: string) => void;
  deleteArea: (id: string) => void;
  updateProfile: (p: { displayName: string; tz: string; theme: M.Theme; perfMode: M.Perf }) => void;
};

/** Penghapusan terakhir yang masih bisa dibatalkan. */
export type Undo = { id: number; label: string; run: () => void; dismiss: () => void };

type Store = {
  ready: boolean;
  data: M.AppData;
  today: string;
  actions: Actions;
  exportJson: () => string;
  importJson: (text: string) => void;
  resetAll: () => void;
  undo: Undo | null;
  /** Browser menolak menyimpan (biasanya penuh): perubahan hanya ada di layar. */
  saveFailed: boolean;
  /** Kapan terakhir mengekspor cadangan di perangkat ini. */
  backupAt: number | null;
  sync: {
    config: SyncTarget | null;
    status: SyncStatus;
    setConfig: (c: SyncTarget | null) => void;
    syncNow: () => Promise<void>;
    test: (c: SyncConfig) => Promise<void>;
    /** Pindah ke halaman login Google, lalu kembali ke halaman ini. */
    signInGoogle: () => void;
  };
};

const Ctx = createContext<Store | null>(null);
export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore harus dipakai di dalam <StoreProvider>");
  return s;
}

const IDLE: Store = {
  ready: false, data: M.emptyData("Asia/Jakarta", { now: 0, uid: () => "" }), today: "1970-01-01",
  actions: {} as Actions, exportJson: () => "", importJson: () => {}, resetAll: () => {},
  undo: null, saveFailed: false, backupAt: null,
  sync: { config: null, status: { state: "off" }, setConfig: () => {}, syncNow: async () => {}, test: async () => {}, signInGoogle: () => {} },
};
const never = () => () => {};

/** Data hanya ada di browser: HTML statis memakai IDLE, lalu data asli dimuat setelah hidrasi. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  return inBrowser ? <LiveStore>{children}</LiveStore> : <Ctx.Provider value={IDLE}>{children}</Ctx.Provider>;
}

function LiveStore({ children }: { children: ReactNode }) {
  const [data, setData] = useState<M.AppData>(load);
  const [config, setCfgState] = useState<SyncTarget | null>(loadTarget);
  const [status, setStatus] = useState<SyncStatus>(() => ({ state: loadTarget() ? "idle" : "off" }));
  const [now, setNow] = useState(() => Date.now());
  const [undo, setUndo] = useState<Undo | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [backupAt, setBackupAt] = useState(() => Number(localStorage.getItem(BACKUP_KEY)) || null);
  const dataRef = useRef(data);
  const lastRaw = useRef<string | null>(null); // isi localStorage terakhir yang sudah kita ketahui
  const lastSynced = useRef<string>("");
  const busy = useRef(false);

  const { tz, theme, perfMode } = data.profile;
  // "today" mengikuti zona waktu profil dan berganti saat tengah malam (juga saat tab dibuka lagi)
  const today = localDateKey(new Date(now), tz);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, []);

  // tema bisa berubah dari tab lain, perangkat lain, atau sistem (saat "Otomatis")
  useEffect(() => {
    setTheme(theme);
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const on = () => setTheme(theme);
    mq?.addEventListener("change", on);
    return () => mq?.removeEventListener("change", on);
  }, [theme]);
  useEffect(() => setPerf(perfMode), [perfMode]);

  /** Gabungkan dulu tulisan tab lain. Tanpa ini tab lama menimpa catatan tab baru. */
  const pull = useCallback((): M.AppData => {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw && raw !== lastRaw.current) {
      lastRaw.current = raw;
      try {
        dataRef.current = mergeData(dataRef.current, M.parseAppData(raw));
        setData(dataRef.current);
      } catch { /* isi rusak: pertahankan yang ada di memori */ }
    }
    return dataRef.current;
  }, []);
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === DATA_KEY) pull(); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, [pull]);

  const commit = useCallback((next: M.AppData) => {
    dataRef.current = next;
    setData(next);
    try {
      const raw = JSON.stringify(next);
      localStorage.setItem(DATA_KEY, raw);
      lastRaw.current = raw;
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, []);
  const apply = useCallback((fn: (d: M.AppData, c: M.Ctx) => M.AppData) => {
    const cur = pull();
    const next = fn(cur, M.defaultCtx());
    if (next !== cur) commit(next);
  }, [commit, pull]);
  /** Seperti apply, tetapi menawarkan "Urungkan". */
  const applyUndoable = useCallback((label: (d: M.AppData) => string, fn: (d: M.AppData, c: M.Ctx) => M.AppData) => {
    const before = pull();
    const after = fn(before, M.defaultCtx());
    if (after === before) return;
    commit(after);
    const dismiss = () => setUndo(null);
    setUndo({ id: Date.now(), label: label(before), dismiss, run: () => { apply((d, c) => M.undoChange(d, before, after, c)); dismiss(); } });
  }, [apply, commit, pull]);

  const syncNow = useCallback(async () => {
    const cfg = loadTarget();
    if (!cfg || busy.current) return;
    busy.current = true;
    let leaving = false;
    setStatus((s) => ({ ...s, state: "syncing" }));
    try {
      if (isGoogle(cfg) && cfg.expiresAt < Date.now() + 60_000) {
        const next = await renewQuietly(cfg);
        if (next === "leaving") { leaving = true; return; }
        throw next === "login" ? new SyncError("auth", "Login Google perlu diperbarui.") : new SyncError("network", "Sedang offline. Data dikirim saat internet kembali.");
      }
      const merged = await syncWith(cfg, pull());
      lastSynced.current = JSON.stringify(merged);
      commit(mergeData(pull(), merged)); // keep edits made while syncing
      setStatus({ state: "ok", at: Date.now() });
    } catch (e) {
      const needsLogin = isGoogle(cfg) && e instanceof SyncError && e.code === "auth";
      if (needsLogin && isGoogle(loadTarget())) saveTarget({ ...cfg, expiresAt: 0 }); // token ditolak: jangan dipakai lagi
      setStatus({ state: "error", at: Date.now(), message: e instanceof SyncError ? e.message : "Sinkron gagal.", needsLogin, blocked: e instanceof SyncError && BLOCKING.has(e.code) });
    } finally {
      busy.current = leaving; // sedang menuju Google: jangan mulai sinkron lain
    }
  }, [commit, pull]);

  useEffect(watchTouch, []); // sebelum efek sinkron, supaya "baru dibuka lagi" tercatat lebih dulu
  // sync: on start, after local changes (debounced), when tab regains focus / connection returns
  useEffect(() => {
    if (!config) return;
    if (JSON.stringify(data) === lastSynced.current) return;
    const id = setTimeout(() => void syncNow(), 4000);
    return () => clearTimeout(id);
  }, [data, config, syncNow]);
  useEffect(() => {
    if (!config) return;
    const on = () => { if (document.visibilityState !== "hidden") void syncNow(); };
    const first = setTimeout(on, 0);
    document.addEventListener("visibilitychange", on);
    window.addEventListener("online", on);
    return () => { clearTimeout(first); document.removeEventListener("visibilitychange", on); window.removeEventListener("online", on); };
  }, [config, syncNow]);

  const actions = useMemo<Actions>(() => {
    const day = (d: M.AppData, c: M.Ctx) => localDateKey(new Date(c.now), d.profile.tz);
    const named = (key: "tasks" | "goals", id: string) => (d: M.AppData) => `${d[key].find((x) => x.id === id)?.title ?? "Item"} dihapus`;
    return {
      addTask: (i) => apply((d, c) => M.addTask(d, { ...i, date: i.date ?? day(d, c) }, c)),
      updateTask: (id, p) => apply((d, c) => M.updateTask(d, id, p, c)),
      moveTasks: (ids, date) => applyUndoable(() => (ids.length === 1 ? "Tugas dipindahkan" : `${ids.length} tugas dipindahkan`), (d, c) => M.moveTasks(d, ids, date, c)),
      toggleTask: (id, done) => apply((d, c) => M.toggleTask(d, id, done, c)),
      deleteTask: (id) => applyUndoable(named("tasks", id), (d, c) => M.deleteTask(d, id, c)),
      createHabit: (i) => apply((d, c) => M.createHabit(d, { ...i, startDate: day(d, c) }, c)),
      updateHabit: (id, p) => apply((d, c) => M.updateHabit(d, id, p, c)),
      logHabit: (id, date, v) => apply((d, c) => M.logHabit(d, id, date, v, c)),
      resetWithout: (id) => applyUndoable((d) => `${d.habits.find((h) => h.id === id)?.name ?? "Hitungan"} dimulai ulang`, (d, c) => M.resetWithout(d, id, day(d, c), c)),
      deleteHabit: (id) => applyUndoable((d) => `${d.habits.find((h) => h.id === id)?.name ?? "Kebiasaan"} dihapus`, (d, c) => M.deleteHabit(d, id, c)),
      createGoal: (i) => apply((d, c) => M.createGoal(d, i, c)),
      updateGoal: (id, p) => apply((d, c) => M.updateGoal(d, id, p, c)),
      updateGoalProgress: (id, p) => apply((d, c) => M.updateGoalProgress(d, id, p, c)),
      reorderGoals: (ids) => apply((d, c) => M.reorderGoals(d, ids, c)),
      deleteGoal: (id) => applyUndoable(named("goals", id), (d, c) => M.deleteGoal(d, id, c)),
      setCheckin: (patch, date) => apply((d, c) => M.setCheckin(d, date ?? day(d, c), patch, c)),
      createArea: (i) => apply((d, c) => M.createArea(d, i, c)),
      renameArea: (id, n) => apply((d, c) => M.renameArea(d, id, n, c)),
      deleteArea: (id) => applyUndoable((d) => `Area ${d.areas.find((a) => a.id === id)?.name ?? ""} dihapus`, (d, c) => M.deleteArea(d, id, c)),
      updateProfile: (p) => apply((d, c) => M.updateProfile(d, p, c)),
    };
  }, [apply, applyUndoable]);

  const value: Store = {
    ready: true, data, today, actions, undo, saveFailed, backupAt,
    exportJson: () => {
      const at = Date.now();
      try { localStorage.setItem(BACKUP_KEY, String(at)); } catch { /* penyimpanan penuh: ekspor tetap jalan */ }
      setBackupAt(at);
      return JSON.stringify(pull(), null, 2);
    },
    importJson: (text) => {
      const parsed = M.parseAppData(text);
      const cur = pull();
      const newest = Math.max(Date.now(), ...cur.tombstones.map((t) => t.deletedAt + 1));
      const incoming = M.reviveAll(parsed, { ...M.defaultCtx(), now: newest });
      commit(mergeData(cur, incoming));
    },
    resetAll: () => applyUndoable(() => "Semua data dihapus", (d, c) => M.wipe(d, c)),
    sync: {
      config, status,
      setConfig: (c) => {
        saveTarget(c);
        lastSynced.current = "";
        setCfgState(c);
        setStatus({ state: c ? "idle" : "off" });
      },
      syncNow,
      test: async (c) => { await testConnection(c); },
      signInGoogle: () => { const c = loadTarget(); goToGoogle(false, isGoogle(c) ? c.email : undefined); },
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
