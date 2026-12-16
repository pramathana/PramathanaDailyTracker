"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { setTheme, setPerf, type Theme, type Perf } from "@/lib/theme";

export type ProfileVM = { displayName: string; tz: string; theme: Theme; perfMode: Perf };
export type SettingsActions = {
  update: (p: ProfileVM) => Promise<void>;
  deleteAccount: () => Promise<{ error: string } | void>;
};

const ZONES = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "Asia/Singapore", "UTC"];

export function SettingsForm({ profile, actions }: { profile: ProfileVM; actions: SettingsActions }) {
  const [p, setP] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [delError, setDelError] = useState<string | null>(null);
  const zones = ZONES.includes(p.tz) ? ZONES : [p.tz, ...ZONES];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setTheme(p.theme);
    setPerf(p.perfMode);
    await actions.update({ ...p, displayName: p.displayName.trim() });
    setSaved(true);
  }

  return (
    <div className="space-y-4">
      <GlassCard className="p-4">
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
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

      <GlassCard className="p-4">
        <h2 className="font-medium">Data</h2>
        <a href="/api/export" download className="glass-pill mt-2 inline-block">Ekspor data (JSON)</a>
      </GlassCard>

      <GlassCard className="space-y-2 p-4">
        <h2 className="font-medium" style={{ color: "var(--danger)" }}>Zona berbahaya</h2>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>Menghapus akun menghapus semua data secara permanen dan tidak bisa dibatalkan.</p>
        <label className="block text-sm">Ketik HAPUS untuk mengonfirmasi
          <input className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </label>
        <button className="btn-primary" style={{ background: "var(--danger)" }} disabled={confirm !== "HAPUS"}
          onClick={async () => { const r = await actions.deleteAccount(); setDelError(r && "error" in r ? r.error : null); }}>Hapus akun permanen</button>
        {delError && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{delError}</p>}
      </GlassCard>
    </div>
  );
}
