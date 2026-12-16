"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { Ring } from "@/components/glass/Ring";
import { dayScore, type ScoreItem } from "@/domain/score";

export type Slot = "morning" | "afternoon" | "evening";
export type Task = { id: string; title: string; slot: Slot; done: boolean; weight: number };

export type TodayActions = {
  add: (input: { title: string; slot: Slot }) => Promise<void>;
  toggle: (id: string, done: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const SLOTS: { v: Slot; label: string }[] = [
  { v: "morning", label: "Pagi" },
  { v: "afternoon", label: "Siang" },
  { v: "evening", label: "Malam" },
];

export function TodayView({ tasks, actions, extraItems = [] }: { tasks: Task[]; actions: TodayActions; extraItems?: ScoreItem[] }) {
  const [list, setList] = useState(tasks);
  const [title, setTitle] = useState("");
  const [slot, setSlot] = useState<Slot>("morning");
  useEffect(() => setList(tasks), [tasks]);

  const score = dayScore([...list, ...extraItems]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setTitle("");
    await actions.add({ title: t, slot });
  }

  function toggle(task: Task) {
    const done = !task.done;
    setList((l) => l.map((x) => (x.id === task.id ? { ...x, done } : x)));
    void actions.toggle(task.id, done);
  }

  function remove(task: Task) {
    setList((l) => l.filter((x) => x.id !== task.id));
    void actions.remove(task.id);
  }

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_auto]">
      <div className="space-y-4">
        <GlassCard className="p-4">
          <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
            <label className="min-w-40 flex-1 text-sm">
              Tugas baru
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="field" />
            </label>
            <label className="text-sm">
              Waktu
              <select value={slot} onChange={(e) => setSlot(e.target.value as Slot)} className="field">
                {SLOTS.map((s) => (
                  <option key={s.v} value={s.v}>{s.label}</option>
                ))}
              </select>
            </label>
            <button className="btn-primary">Tambah</button>
          </form>
        </GlassCard>

        {list.length === 0 && (
          <GlassCard className="p-6 text-center" >
            <p style={{ color: "var(--fg-muted)" }}>Belum ada tugas hari ini. Tambahkan yang pertama di atas.</p>
          </GlassCard>
        )}

        {SLOTS.map(({ v, label }) => {
          const items = list.filter((t) => t.slot === v);
          if (items.length === 0) return null;
          return (
            <GlassCard key={v} as="section" className="p-4">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--fg-muted)" }}>{label}</h2>
              <ul className="space-y-1">
                {items.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 rounded-xl px-1 py-1">
                    <label className="flex min-h-11 flex-1 items-center gap-3">
                      <input type="checkbox" checked={t.done} onChange={() => toggle(t)} className="h-5 w-5 accent-[var(--accent)]" aria-label={t.title} />
                      <span className={t.done ? "line-through opacity-60" : ""}>{t.title}</span>
                    </label>
                    <button onClick={() => remove(t)} aria-label={`Hapus ${t.title}`} className="glass-pill !px-2">✕</button>
                  </li>
                ))}
              </ul>
            </GlassCard>
          );
        })}
      </div>
      <GlassCard className="grid h-fit place-items-center gap-2 p-6">
        <Ring value={score} size={140} label="Skor hari ini" />
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>Skor hari ini</p>
      </GlassCard>
    </div>
  );
}
