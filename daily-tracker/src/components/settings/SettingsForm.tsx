"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { setTheme, setPerf } from "@/lib/theme";
import { downloadJson } from "@/lib/download";
import { parseRepo, type SyncConfig } from "@/lib/sync/github";
import type { Theme, Perf } from "@/lib/data/model";

export type ProfileVM = { displayName: string; tz: string; theme: Theme; perfMode: Perf };
export type SyncStatusVM = { state: "off" | "idle" | "syncing" | "ok" | "error"; at?: number; message?: string };

export type SettingsFormProps = {
  profile: ProfileVM;
  onSaveProfile: (p: ProfileVM) => void;
  sync: {
    config: SyncConfig | null;
    status: SyncStatusVM;
    onSave: (c: SyncConfig | null) => void;
    onTest: (c: SyncConfig) => Promise<void>;
    onSyncNow: () => Promise<void>;
  };
  data: { exportJson: () => string; importJson: (text: string) => void; resetAll: () => void; backupAt?: number | null };
};

const ZONES = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "Asia/Singapore", "UTC"];
const DEFAULT_PATH = "daily-tracker/data.json";
const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new";

export function SettingsForm({ profile, onSaveProfile, sync, data }: SettingsFormProps) {
  const [p, setP] = useState(profile);
  const [saved, setSaved] = useState(false);
  const zones = ZONES.includes(p.tz) ? ZONES : [p.tz, ...ZONES];

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setTheme(p.theme);
    setPerf(p.perfMode);
    onSaveProfile({ ...p, displayName: p.displayName.trim() });
    setSaved(true);
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
      <GlassCard className="p-5">
        <h2 className="card-title mb-3">Profil dan tampilan</h2>
        <form onSubmit={saveProfile} className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Nama
            <input className="field" value={p.displayName} onChange={(e) => { setSaved(false); setP({ ...p, displayName: e.target.value }); }} />
          </label>
          <label className="text-sm">Zona waktu
            <select className="field" value={p.tz} onChange={(e) => setP({ ...p, tz: e.target.value })}>
              {zones.map((z) => <option key={z}>{z}</option>)}
            </select>
          </label>
          <label className="text-sm">Tema
            <select className="field" value={p.theme} onChange={(e) => setP({ ...p, theme: e.target.value as Theme })}>
              <option value="light">Terang</option><option value="dark">Gelap</option><option value="auto">Otomatis</option>
            </select>
          </label>
          <label className="text-sm">Efek kaca
            <select className="field" value={p.perfMode} onChange={(e) => setP({ ...p, perfMode: e.target.value as Perf })}>
              <option value="auto">Otomatis</option><option value="full">Penuh</option><option value="lite">Ringan (tanpa blur)</option>
            </select>
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button className="btn-primary">Simpan</button>
            {saved && <span role="status" className="text-sm">Tersimpan</span>}
          </div>
        </form>
      </GlassCard>

      <SyncPanel sync={sync} />
      </div>
      <div className="min-w-0 space-y-4"><DataPanel data={data} /></div>
    </div>
  );
}

function statusText(s: SyncStatusVM) {
  if (s.state === "syncing") return "Menyinkronkan…";
  if (s.state === "ok") return `Tersinkron ${s.at ? new Date(s.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : ""}`.trim();
  if (s.state === "idle") return "Menunggu sinkron";
  return "";
}

function SyncPanel({ sync }: { sync: SettingsFormProps["sync"] }) {
  const [repo, setRepo] = useState("");
  const [token, setToken] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const cfg = sync.config;

  function build(): SyncConfig | null {
    if (!parseRepo(repo)) { setMsg({ ok: false, text: "Isi repo dengan format pemilik/nama, mis. dewi/data-tracker." }); return null; }
    if (!token.trim()) { setMsg({ ok: false, text: "Token GitHub wajib diisi." }); return null; }
    return { token: token.trim(), repo: repo.trim(), path: DEFAULT_PATH, branch: "main" };
  }
  async function test() {
    const c = build();
    if (!c) return;
    try { await sync.onTest(c); setMsg({ ok: true, text: "Terhubung ✓" }); }
    catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : "Gagal terhubung." }); }
  }
  function save() {
    const c = build();
    if (!c) return;
    setMsg(null);
    sync.onSave(c);
    setToken("");
  }

  return (
    <GlassCard className="space-y-3 p-5">
      <h2 className="card-title">Sinkron GitHub</h2>
      {cfg ? (
        <div className="space-y-2">
          <p className="text-sm">Terhubung ke <strong>{cfg.repo}</strong> <span className="muted">({cfg.path})</span></p>
          <p className="muted text-sm" role="status">{statusText(sync.status)}</p>
          {sync.status.state === "error" && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{sync.status.message}</p>}
          <div className="flex gap-2">
            <button className="btn-primary" onClick={() => void sync.onSyncNow()}>Sinkron sekarang</button>
            <button className="btn-plain" onClick={() => sync.onSave(null)}>Putuskan</button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm muted">
            Simpan data ke repo GitHub <strong>privat</strong> milikmu agar HP dan laptop sama. Buat repo kosong, lalu buat{" "}
            <a className="underline" href={TOKEN_URL} target="_blank" rel="noreferrer">fine-grained token</a> yang hanya boleh
            akses repo itu dengan izin <em>Contents: Read and write</em>. Token disimpan hanya di perangkat ini. Jangan dipakai di perangkat bersama.
          </p>
          <label className="block text-sm">Repo data
            <input className="field" placeholder="dewi/data-tracker" value={repo} onChange={(e) => setRepo(e.target.value)} autoComplete="off" />
          </label>
          <label className="block text-sm">Token GitHub
            <input className="field" type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" />
          </label>
          {msg && (msg.ok
            ? <p role="status" className="text-sm">{msg.text}</p>
            : <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{msg.text}</p>)}
          <div className="flex gap-2">
            <button type="button" className="btn-plain" onClick={() => void test()}>Tes koneksi</button>
            <button type="button" className="btn-primary" onClick={save}>Simpan &amp; sinkron</button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

function readText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Gagal membaca file."));
    r.readAsText(file);
  });
}

function DataPanel({ data }: { data: SettingsFormProps["data"] }) {
  const [confirm, setConfirm] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      data.importJson(await readText(file));
      setNote({ ok: true, text: "Data berhasil digabungkan." });
    } catch (err) {
      setNote({ ok: false, text: err instanceof Error ? err.message : "Gagal mengimpor." });
    }
  }

  return (
    <>
      <GlassCard className="space-y-3 p-5">
        <h2 className="card-title">Data</h2>
        <p className="muted text-sm">
          {data.backupAt ? `Cadangan terakhir ${new Date(data.backupAt).toLocaleDateString("id-ID", { dateStyle: "long" })}.` : "Belum pernah dicadangkan dari perangkat ini."}{" "}
          Impor menggabungkan isi file dengan data yang sudah ada.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-plain" onClick={() => downloadJson(data.exportJson())}>Ekspor data (JSON)</button>
          <label className="btn-plain inline-flex items-center">
            Impor data (JSON)
            <input type="file" accept="application/json,.json" className="sr-only" onChange={onImport} aria-label="Impor data (JSON)" />
          </label>
        </div>
        {note && (note.ok
          ? <p role="status" className="text-sm">{note.text}</p>
          : <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{note.text}</p>)}
      </GlassCard>

      <GlassCard className="space-y-3 p-5">
        <h2 className="card-title" style={{ color: "var(--danger)" }}>Zona berbahaya</h2>
        <p className="text-sm muted">Menghapus semua data di perangkat ini. Jika sinkron GitHub aktif, penghapusan ikut tersinkron.</p>
        <label className="block text-sm">Ketik HAPUS untuk mengonfirmasi
          <input className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </label>
        <button className="btn-primary danger" disabled={confirm !== "HAPUS"}
          onClick={() => { data.resetAll(); setConfirm(""); }}>Hapus semua data</button>
      </GlassCard>
    </>
  );
}
