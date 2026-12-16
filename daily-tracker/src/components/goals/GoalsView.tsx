"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { clampProgress, moveItem, MAX_GOALS_PER_YEAR } from "@/domain/goals";

export type GoalVM = {
  id: string; title: string; areaId: string | null; year: number; target: number; progress: number;
};
export type NewGoal = { title: string; areaId: string | null; year: number; target: number };
export type GoalActions = {
  create: (g: NewGoal) => Promise<void>;
  progress: (id: string, progress: number) => Promise<void>;
  reorder: (ids: string[]) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

export function GoalsView({ goals, year, areas, actions }: {
  goals: GoalVM[]; year: number; areas: { id: string; name: string }[]; actions: GoalActions;
}) {
  const [list, setList] = useState(goals);
  useEffect(() => setList(goals), [goals]);
  const [title, setTitle] = useState("");
  const [areaId, setAreaId] = useState<string | null>(null);
  const [target, setTarget] = useState(100);
  const full = list.length >= MAX_GOALS_PER_YEAR;
  const areaName = (id: string | null) => areas.find((a) => a.id === id)?.name;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t || full) return;
    setTitle("");
    await actions.create({ title: t, areaId, year, target: Math.max(1, target || 100) });
  }

  function move(id: string, dir: -1 | 1) {
    const ids = moveItem(list.map((g) => g.id), id, dir);
    setList((l) => ids.map((i) => l.find((g) => g.id === i)!));
    void actions.reorder(ids);
  }

  function setProgress(g: GoalVM, raw: string) {
    const v = clampProgress(Number(raw), g.target);
    setList((l) => l.map((x) => (x.id === g.id ? { ...x, progress: v } : x)));
    void actions.progress(g.id, v);
  }

  return (
    <div className="space-y-4">
      <GlassCard className="p-4">
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
          <label className="min-w-40 flex-1 text-sm">Tujuan baru
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="w-24 text-sm">Target
            <input className="field" type="number" min={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
          </label>
          {areas.length > 0 && (
            <label className="text-sm">Area
              <select className="field" value={areaId ?? ""} onChange={(e) => setAreaId(e.target.value || null)}>
                <option value="">—</option>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
          )}
          <button className="btn-primary">Tambah tujuan</button>
        </form>
        {full && (
          <p className="mt-2 text-sm" role="status" style={{ color: "var(--fg-muted)" }}>
            Batas {MAX_GOALS_PER_YEAR} tujuan untuk {year} sudah tercapai. Selesaikan atau hapus satu dulu.
          </p>
        )}
      </GlassCard>

      {list.length === 0 && (
        <GlassCard className="p-6 text-center"><p style={{ color: "var(--fg-muted)" }}>Belum ada tujuan untuk {year}.</p></GlassCard>
      )}

      <ol className="space-y-3">
        {list.map((g, i) => {
          const pct = Math.round((g.progress / g.target) * 100);
          return (
            <li key={g.id}>
              <GlassCard className="p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-6 text-sm tabular-nums" style={{ color: "var(--fg-muted)" }}>{i + 1}</span>
                  <div className="min-w-32 flex-1">
                    <h2 className="font-medium">{g.title}</h2>
                    {areaName(g.areaId) && <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{areaName(g.areaId)}</p>}
                  </div>
                  <label className="flex items-center gap-1 text-sm">
                    <span className="sr-only">Progres {g.title}</span>
                    <input aria-label={`Progres ${g.title}`} type="number" min={0} max={g.target} defaultValue={g.progress}
                      key={g.progress} className="field !mt-0 !w-24"
                      onBlur={(e) => setProgress(g, e.target.value)} />
                    <span>/ {g.target}</span>
                  </label>
                  <div className="flex gap-1">
                    <button className="glass-pill !px-2" aria-label={`Naikkan ${g.title}`} onClick={() => move(g.id, -1)}>↑</button>
                    <button className="glass-pill !px-2" aria-label={`Turunkan ${g.title}`} onClick={() => move(g.id, 1)}>↓</button>
                    <button className="glass-pill !px-2" aria-label={`Hapus ${g.title}`}
                      onClick={() => { setList((l) => l.filter((x) => x.id !== g.id)); void actions.remove(g.id); }}>✕</button>
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: "var(--ring-track)" }} role="progressbar"
                  aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Progres ${g.title} persen`}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--accent)" }} />
                </div>
              </GlassCard>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
