"use client";
import { useState } from "react";
import { Choice } from "@/components/ui/Choice";
import { SLOTS, type Slot } from "@/domain/dashboard";
import { areaColor } from "@/lib/color";
import type { Area } from "@/lib/data/model";

export type TaskInput = { title: string; time: string | null; slot: Slot; areaId: string | null; date: string };
type Props = {
  initial: Omit<TaskInput, "title"> & { title?: string }; areas: Area[]; edit?: boolean; askDate?: boolean; autoFocus?: boolean;
  onSubmit: (t: TaskInput) => void; onCancel?: () => void;
};

/** Dipakai untuk menambah dan mengubah. Pilihan Pagi/Siang/Malam hanya tampil bila tugasnya tidak berjam. */
export function TaskForm({ initial, areas, edit = false, askDate = edit, autoFocus = false, onSubmit, onCancel }: Props) {
  const [f, setF] = useState<TaskInput>({ title: "", ...initial });
  const set = (p: Partial<TaskInput>) => setF({ ...f, ...p });
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const title = f.title.trim();
    if (!title || !f.date) return;
    onSubmit({ ...f, title });
    if (!edit) set({ title: "", time: null });
  }
  return (
    <form onSubmit={submit} onKeyDown={(e) => { if (e.key === "Escape") onCancel?.(); }} className="space-y-3">
      <div className="flex gap-2">
        <input className="field !mt-0 min-w-0 flex-1" aria-label={edit ? "Nama tugas" : "Tugas baru"} placeholder="Tulis tugas" value={f.title} maxLength={200} autoFocus={autoFocus || edit} onChange={(e) => set({ title: e.target.value })} />
        <input className="field !mt-0 !w-28 shrink-0" type="time" aria-label="Jam (boleh kosong)" value={f.time ?? ""} onChange={(e) => set({ time: e.target.value || null })} />
      </div>
      {askDate && <input className="field !mt-0" type="date" aria-label="Tanggal" value={f.date} required onChange={(e) => set({ date: e.target.value })} />}
      {!f.time && <Choice kind="boxes" label="Waktu" options={SLOTS} value={f.slot} onChange={(slot) => set({ slot })} />}
      {areas.length > 0 && (
        <Choice kind="chips" label="Area" value={f.areaId ?? ""} onChange={(v) => set({ areaId: v || null })}
          options={[...areas.map((a) => ({ v: a.id, label: a.name, dot: areaColor(a.color) })), { v: "", label: "Tanpa area", dot: "var(--fg-muted)" }]} />
      )}
      <div className="flex gap-2">
        <button className="btn-primary flex-1">{edit ? "Simpan" : "Tambah tugas"}</button>
        {onCancel && <button type="button" className="btn-plain !min-h-[46px]" onClick={onCancel}>Batal</button>}
      </div>
    </form>
  );
}
