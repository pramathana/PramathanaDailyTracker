"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { setTheme, setPerf } from "@/lib/theme";
import { downloadJson } from "@/lib/download";
import { Choice } from "@/components/ui/Choice";
import { BASE_PATH } from "@/lib/basePath";
import { parseRepo, type SyncConfig } from "@/lib/sync/github";
import { isGoogle, type SyncTarget } from "@/lib/sync/config";
import { googleClientId, inAppBrowser } from "@/lib/sync/googleAuth";
import type { Theme, Perf } from "@/lib/data/model";

export type ProfileVM = { displayName: string; tz: string; theme: Theme; perfMode: Perf };
export type SyncStatusVM = { state: "off" | "idle" | "syncing" | "ok" | "error"; at?: number; message?: string; needsLogin?: boolean };

export type SettingsFormProps = {
  profile: ProfileVM;
  onSaveProfile: (p: ProfileVM) => void;
  sync: {
    config: SyncTarget | null;
    status: SyncStatusVM;
    onSave: (c: SyncConfig | null) => void;
    onTest: (c: SyncConfig) => Promise<void>;
    onSyncNow: () => Promise<void>;
    onGoogle: () => void;
  };
  data: { exportJson: () => string; importJson: (text: string) => void; resetAll: () => void; backupAt?: number | null };
};

const ZONES = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "Asia/Singapore", "UTC"];
const DEFAULT_PATH = "daily-tracker/data.json";
// nama, masa berlaku, dan izin sudah terisi; pengguna tinggal memilih repo-nya
const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new?name=Daily+Tracker&description=Sinkron+data+Daily+Tracker&expires_in=365&contents=write";
const NEW_REPO_URL = "https://github.com/new?name=tracker-data&visibility=private";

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
  const google = googleClientId() !== ""; // tanpa Client ID (mis. hasil fork) hanya GitHub yang ditawarkan
  const [place, setPlace] = useState<"google" | "github">(google ? "google" : "github");
  if (sync.config) return <Connected cfg={sync.config} sync={sync} />;
  return (
    <GlassCard className="space-y-3 p-5">
      <h2 className="card-title">Simpan dan sinkronkan data</h2>
      <p className="muted text-sm">Supaya data tidak hilang dan isinya sama di HP dan laptop.{google && " Pilih tempat menyimpannya:"}</p>
      {google && <Choice kind="boxes" label="Tempat menyimpan" value={place} onChange={setPlace}
        options={[{ v: "google", label: "Google Drive" }, { v: "github", label: "GitHub" }]} />}
      {place === "google" ? <GooglePanel onGoogle={sync.onGoogle} /> : <GitHubForm sync={sync} />}
    </GlassCard>
  );
}

function Connected({ cfg, sync }: { cfg: SyncTarget; sync: SettingsFormProps["sync"] }) {
  const { status } = sync;
  return (
    <GlassCard className="space-y-3 p-5">
      <h2 className="card-title">Simpan dan sinkronkan data</h2>
      <p className="text-sm wrap-anywhere">
        {isGoogle(cfg)
          ? <>Tersimpan di Google Drive{cfg.email && <> milik <strong>{cfg.email}</strong></>}</>
          : <>Terhubung ke GitHub, repo <strong>{cfg.repo}</strong> <span className="muted">({cfg.path})</span></>}
      </p>
      <p className="muted text-sm" role="status">{statusText(status)}</p>
      {status.state === "error" && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{status.message}</p>}
      <div className="flex gap-2">
        {status.needsLogin
          ? <button className="btn-primary" onClick={sync.onGoogle}>Masuk lagi dengan Google</button>
          : <button className="btn-primary" onClick={() => void sync.onSyncNow()}>Sinkron sekarang</button>}
        <button className="btn-plain" onClick={() => sync.onSave(null)}>Putuskan</button>
      </div>
    </GlassCard>
  );
}

function OpenElsewhere() {
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}${BASE_PATH}/`;
  const copy = () => navigator.clipboard?.writeText(url).then(() => setCopied(true), () => {}); // bila ditolak, alamatnya tetap bisa disalin manual
  return (
    <div className="space-y-2">
      <p className="text-sm">Google tidak mengizinkan login dari dalam aplikasi lain. Buka alamat ini di Chrome atau Safari:</p>
      <p className="select-all text-sm font-medium wrap-anywhere">{url}</p>
      <div className="flex items-center gap-3">
        <button type="button" className="btn-primary" onClick={() => void copy()}>Salin tautan</button>
        {copied && <span role="status" className="text-sm">Tersalin</span>}
      </div>
    </div>
  );
}

function GooglePanel({ onGoogle }: { onGoogle: () => void }) {
  return (
    <div className="space-y-3">
      <p className="text-sm">Cukup masuk dengan akun Google. Datamu disimpan sebagai satu berkas di Google Drive milikmu sendiri.</p>
      <ul className="muted list-disc space-y-1.5 pl-5 text-sm">
        <li>Aplikasi hanya bisa membuka berkas buatannya, bukan foto, dokumen, atau email.</li>
        <li>Di perangkat lain, masuk dengan akun Google yang sama.</li>
        <li>Satu browser untuk satu orang, karena catatan di browser ini ikut masuk ke akun yang kamu pilih.</li>
      </ul>
      {inAppBrowser(navigator.userAgent) ? <OpenElsewhere /> : <button type="button" className="btn-primary w-full" onClick={onGoogle}>Masuk dengan Google</button>}
      <p className="text-sm"><a className="underline" href={`${BASE_PATH}/privacy/`}>Kebijakan privasi</a></p>
    </div>
  );
}

function GitHubForm({ sync }: { sync: SettingsFormProps["sync"] }) {
  const [repo, setRepo] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** Satu langkah: dites, disimpan, lalu langsung dikirim. Tidak ada keadaan "terhubung tapi belum menyimpan". */
  async function connect(e: React.FormEvent) {
    e.preventDefault();
    if (!parseRepo(repo)) return setError("Isi repo dengan format pemilik/nama, mis. dewi/tracker-data.");
    if (!token.trim()) return setError("Token GitHub wajib diisi.");
    const c: SyncConfig = { token: token.trim(), repo: repo.trim(), path: DEFAULT_PATH, branch: "main" };
    setError(null);
    setBusy(true);
    try {
      await sync.onTest(c);
      sync.onSave(c);
      setToken("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal terhubung.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void connect(e)} className="space-y-3">
      <p className="muted text-sm">Simpan data ke repo GitHub <strong>privat</strong> milikmu agar HP dan laptop sama.</p>
      <ol className="muted list-decimal space-y-1.5 pl-5 text-sm">
        <li>Belum punya repo? <a className="underline" href={NEW_REPO_URL} target="_blank" rel="noreferrer">Buat repo privat</a> dan nyalakan Add README.</li>
        <li><a className="underline" href={TOKEN_URL} target="_blank" rel="noreferrer">Buat token</a>. Pilih <em>Only select repositories</em>, lalu repo itu saja. Izinnya sudah terisi.</li>
        <li>Tempel tokennya di bawah. Token hanya disimpan di perangkat ini, jadi jangan dipakai di perangkat bersama.</li>
      </ol>
      <label className="block text-sm">Repo data
        <input className="field" placeholder="dewi/tracker-data" value={repo} onChange={(e) => setRepo(e.target.value)} autoComplete="off" />
      </label>
      <label className="block text-sm">Token GitHub
        <input className="field" type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" />
      </label>
      {error && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Menyambungkan…" : "Sambungkan"}</button>
    </form>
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
        <p className="text-sm muted">Menghapus semua data di perangkat ini. Jika sinkron aktif, penghapusan ikut tersinkron.</p>
        <label className="block text-sm">Ketik HAPUS untuk mengonfirmasi
          <input className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </label>
        <button className="btn-primary danger" disabled={confirm !== "HAPUS"}
          onClick={() => { data.resetAll(); setConfirm(""); }}>Hapus semua data</button>
      </GlassCard>
    </>
  );
}
