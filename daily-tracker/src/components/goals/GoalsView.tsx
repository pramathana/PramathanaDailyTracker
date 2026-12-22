"use client";
import { useRef, useState } from "react";
import { Collapse } from "@/components/motion/Collapse";
import { CountUp } from "@/components/motion/CountUp";
import { useFlip } from "@/components/motion/useFlip";
import { leaveRow } from "@/lib/motion";
import { GlassCard } from "@/components/glass/GlassCard";
import { AddButton, CardHead, SegmentBar, Tile } from "@/components/ui/Card";
import { Choice } from "@/components/ui/Choice";
import { RowMenu } from "@/components/ui/RowMenu";
import { clampProgress, moveItem, progressStep, MAX_GOALS_PER_YEAR } from "@/domain/goals";
import { areaColor } from "@/lib/color";
import type { Area, GoalPatch } from "@/lib/data/model";

export type GoalVM = { id: string; title: string; areaId: string | null; year: number; target: number; progress: number };
type GoalInput = { title: string; areaId: string | null; target: number };
export type GoalActions = {
  create: (g: GoalInput & { year: number }) => void;
  update: (id: string, p: GoalPatch) => void;
  progress: (id: string, progress: number) => void;
  reorder: (ids: string[]) => void;
  remove: (id: string) => void;
};
const pctOf = (g: GoalVM) => Math.round((g.progress / g.target) * 100);

export function GoalsView({ goals, year, areas, actions }: { goals: GoalVM[]; year: number; areas: Area[]; actions: GoalActions }) {
  const [opened, setOpened] = useState<boolean | null>(null);
  const open = opened ?? goals.length === 0;
  const list = useFlip<HTMLOListElement>(goals.map((g) => g.id).join());
  const full = goals.length >= MAX_GOALS_PER_YEAR;
  const move = (id: string, dir: -1 | 1) => actions.reorder(moveItem(goals.map((g) => g.id), id, dir));
  return (
    <div className="space-y-4">
      {goals.length > 0 && <Summary goals={goals} areas={areas} />}
      <GlassCard as="section" className="p-5">
        <CardHead title={`Tujuan ${year}`} count={`${goals.length} dari ${MAX_GOALS_PER_YEAR}`}><AddButton label="Tulis tujuan baru" open={open} onClick={() => setOpened(!open)} /></CardHead>
        <Collapse open={open}>{full
          ? <p className="muted pb-3" role="status">Batas {MAX_GOALS_PER_YEAR} tujuan untuk {year} sudah tercapai. Selesaikan atau hapus satu dulu.</p>
          : <div className="max-w-xl pb-4"><GoalForm areas={areas} autoFocus={opened === true} onSubmit={(g) => { actions.create({ ...g, year }); setOpened(true); }} /></div>}</Collapse>
        {goals.length === 0 && <p className="muted">Belum ada tujuan untuk {year}. Tulis yang paling kamu inginkan dulu.</p>}
        <ol ref={list} className="divide">
          {goals.map((g, i) => <GoalRow key={g.id} g={g} rank={i + 1} last={i === goals.length - 1} areas={areas} actions={actions} onMove={(dir) => move(g.id, dir)} />)}
        </ol>
      </GlassCard>
    </div>
  );
}

function Summary({ goals, areas }: { goals: GoalVM[]; areas: Area[] }) {
  const pct = goals.map(pctOf);
  const average = Math.round(pct.reduce((s, p) => s + p, 0) / goals.length);
  return (
    <GlassCard as="section" className="grid gap-x-10 gap-y-6 p-6 sm:p-7 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div>
        <h2 className="font-medium">Kemajuan semua tujuan</h2>
        <p className="display mt-3 text-7xl tabular-nums"><CountUp value={average} /></p>
      </div>
      <div className="min-w-0">
        <dl className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Tile label="Tercapai" value={pct.filter((p) => p >= 100).length} />
          <Tile label="Lebih dari separuh" value={pct.filter((p) => p >= 50 && p < 100).length} />
          <Tile label="Baru berjalan" value={pct.filter((p) => p > 0 && p < 50).length} />
          <Tile label="Belum dimulai" value={pct.filter((p) => p === 0).length} />
        </dl>
        <SegmentBar max={goals.length * 100} rest={`${100 - average}% lagi`}
          segments={goals.map((g, i) => ({ id: g.id, label: g.title, value: pct[i], note: `${pct[i]}%`, color: areaColor(areas.find((a) => a.id === g.areaId)?.color ?? null) }))} />
      </div>
    </GlassCard>
  );
}

function GoalForm({ initial, areas, autoFocus = false, onSubmit, onCancel }: { initial?: GoalInput; areas: Area[]; autoFocus?: boolean; onSubmit: (g: GoalInput) => void; onCancel?: () => void }) {
  const [f, setF] = useState<GoalInput>(initial ?? { title: "", areaId: null, target: 100 });
  const edit = initial !== undefined;
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const title = f.title.trim();
    if (!title) return;
    onSubmit({ title, areaId: f.areaId, target: Math.max(1, f.target || 100) });
    if (!edit) setF({ ...f, title: "" });
  }
  return (
    <form onSubmit={submit} onKeyDown={(e) => { if (e.key === "Escape") onCancel?.(); }} className="space-y-3">
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1 text-sm">{edit ? "Nama tujuan" : "Tujuan baru"}
          <input className="field" autoFocus={edit || autoFocus} maxLength={160} placeholder="Misalnya baca 24 buku" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        </label>
        <label className="w-24 text-sm">Target
          <input className="field" type="number" min={1} value={f.target} onChange={(e) => setF({ ...f, target: Number(e.target.value) })} />
        </label>
      </div>
      {areas.length > 0 && (
        <Choice kind="chips" label="Area" value={f.areaId ?? ""} onChange={(v) => setF({ ...f, areaId: v || null })}
          options={[...areas.map((a) => ({ v: a.id, label: a.name, dot: areaColor(a.color) })), { v: "", label: "Tanpa area", dot: "var(--fg-muted)" }]} />
      )}
      <div className="flex gap-2">
        <button className="btn-primary flex-1">{edit ? "Simpan" : "Tambah tujuan"}</button>
        {onCancel && <button type="button" className="btn-plain !min-h-[46px]" onClick={onCancel}>Batal</button>}
      </div>
    </form>
  );
}

function GoalRow({ g, rank, last, areas, actions, onMove }: { g: GoalVM; rank: number; last: boolean; areas: Area[]; actions: GoalActions; onMove: (dir: -1 | 1) => void }) {
  const [editing, setEditing] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  if (editing) return <li data-flip={g.id} className="rise max-w-xl py-4"><GoalForm initial={g} areas={areas} onCancel={() => setEditing(false)} onSubmit={(p) => { actions.update(g.id, p); setEditing(false); }} /></li>;
  const pct = pctOf(g), step = progressStep(g.target);
  const area = areas.find((a) => a.id === g.areaId), color = areaColor(area?.color ?? null);
  const save = (v: number) => { const n = clampProgress(v, g.target); if (n !== g.progress) actions.progress(g.id, n); };
  return (
    <li ref={row} data-flip={g.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-4 md:grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
      <span className="text-lg font-semibold tabular-nums">{rank}</span>
      <div className="min-w-0">
        <h3 className="wrap-anywhere font-medium leading-snug">{g.title}</h3>
        <p className="muted flex items-center gap-1.5 text-sm">{area && <><span className="dot !h-[7px] !w-[7px]" style={{ background: color }} aria-hidden />{area.name}, </>}{pct >= 100 ? "tercapai" : `${pct}%`}</p>
      </div>
      <div className="order-last col-span-3 h-1.5 overflow-hidden rounded-full md:order-none md:col-span-1" style={{ background: `color-mix(in oklab, ${color} 22%, transparent)` }} role="progressbar"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Progres ${g.title} persen`}>
        <div className="grow h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="order-last col-span-3 flex items-center gap-2 text-sm md:order-none md:col-span-1">
        <input aria-label={`Progres ${g.title}`} type="number" min={0} max={g.target} defaultValue={g.progress} key={g.progress}
          className="field !mt-0 !w-20" onBlur={(e) => save(Number(e.target.value))} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        <span className="min-w-16 whitespace-nowrap tabular-nums">dari {g.target}</span>
        <button className="btn-plain !min-h-[46px]" aria-label={`Tambah ${step} ke ${g.title}`} disabled={g.progress >= g.target} onClick={() => save(g.progress + step)}>+{step}</button>
      </div>
      <RowMenu name={g.title} items={[
        { label: "Ubah", onSelect: () => setEditing(true) },
        ...(rank > 1 ? [{ label: "Naikkan", onSelect: () => onMove(-1) }] : []),
        ...(last ? [] : [{ label: "Turunkan", onSelect: () => onMove(1) }]),
        { label: "Hapus", danger: true, onSelect: () => leaveRow(row.current, () => actions.remove(g.id)) },
      ]} />
    </li>
  );
}
