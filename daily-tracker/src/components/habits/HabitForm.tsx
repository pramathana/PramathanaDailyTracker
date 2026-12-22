"use client";
import { useState } from "react";
import { Choice } from "@/components/ui/Choice";
import { areaColor } from "@/lib/color";
import type { Area, Cadence, Kind } from "@/lib/data/model";

export type HabitInput = { name: string; kind: Kind; target: number; cadence: Cadence; perWeek: number; areaId: string | null };
const EMPTY: HabitInput = { name: "", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null };

/** Dipakai untuk membuat dan mengubah. Jenis terkunci saat mengubah karena catatan lama bergantung padanya. */
export function HabitForm({ initial, areas, areaId = null, autoFocus = false, onSubmit, onCancel }: {
  initial?: HabitInput; areas: Area[]; areaId?: string | null; autoFocus?: boolean; onSubmit: (h: HabitInput) => void; onCancel?: () => void;
}) {
  const [f, setF] = useState<HabitInput>(initial ?? { ...EMPTY, areaId });
  const edit = initial !== undefined;
  const set = (p: Partial<HabitInput>) => setF({ ...f, ...p });
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = f.name.trim();
    if (!name) return;
    onSubmit({ ...f, name, target: f.kind === "counter" ? Math.max(1, f.target) : 1, perWeek: Math.min(7, Math.max(1, f.perWeek)) });
    if (!edit) set({ name: "" });
  }
  return (
    <form onSubmit={submit} onKeyDown={(e) => { if (e.key === "Escape") onCancel?.(); }} className="space-y-3">
      <input className="field !mt-0" aria-label={edit ? "Nama kebiasaan" : "Kebiasaan baru"} placeholder="Nama kebiasaan" value={f.name} autoFocus={edit || autoFocus} maxLength={120} onChange={(e) => set({ name: e.target.value })} />
      {!edit && (
        <Choice kind="boxes" label="Jenis" value={f.kind} onChange={(kind) => set({ kind })}
          options={[{ v: "check", label: "Centang" }, { v: "counter", label: "Hitungan" }, { v: "without", label: "Hari tanpa" }]} />
      )}
      {f.kind !== "without" && <Choice kind="boxes" label="Ritme" value={f.cadence} onChange={(cadence) => set({ cadence })} options={[{ v: "daily", label: "Tiap hari" }, { v: "weekly", label: "Beberapa kali sepekan" }]} />}
      {(f.kind === "counter" || (f.kind !== "without" && f.cadence === "weekly")) && (
        <div className="flex gap-2">
          {f.kind === "counter" && <label className="flex-1 text-sm">Target sehari<input className="field" type="number" min={1} value={f.target} onChange={(e) => set({ target: Number(e.target.value) })} /></label>}
          {f.cadence === "weekly" && <label className="flex-1 text-sm">Kali sepekan<input className="field" type="number" min={1} max={7} value={f.perWeek} onChange={(e) => set({ perWeek: Number(e.target.value) })} /></label>}
        </div>
      )}
      {areas.length > 0 && (
        <Choice kind="chips" label="Area" value={f.areaId ?? ""} onChange={(v) => set({ areaId: v || null })}
          options={[...areas.map((a) => ({ v: a.id, label: a.name, dot: areaColor(a.color) })), { v: "", label: "Tanpa area", dot: "var(--fg-muted)" }]} />
      )}
      <div className="flex gap-2">
        <button className="btn-primary flex-1">{edit ? "Simpan" : "Tambah kebiasaan"}</button>
        {onCancel && <button type="button" className="btn-plain !min-h-[46px]" onClick={onCancel}>Batal</button>}
      </div>
    </form>
  );
}
