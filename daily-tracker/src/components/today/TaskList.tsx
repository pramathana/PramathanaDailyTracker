"use client";
import { useRef, useState } from "react";
import { useFlip } from "@/components/motion/useFlip";
import { leaveRow } from "@/lib/motion";
import { RowMenu } from "@/components/ui/RowMenu";
import { addDays, clock } from "@/domain/dates";
import { SLOTS } from "@/domain/dashboard";
import { areaColor } from "@/lib/color";
import type { Area, Task, TaskPatch } from "@/lib/data/model";
import { sortSchedule } from "@/lib/data/selectors";
import { TaskForm } from "./TaskForm";

export type TaskActions = { toggle: (id: string, done: boolean) => void; update: (id: string, p: TaskPatch) => void; remove: (id: string) => void };

export function TaskList({ tasks, areas, today, actions }: { tasks: Task[]; areas: Area[]; today: string; actions: TaskActions }) {
  const sorted = sortSchedule(tasks);
  const box = useFlip<HTMLUListElement>(sorted.map((t) => t.id).join());
  return <ul ref={box} className="divide">{sorted.map((t) => <Row key={t.id} t={t} areas={areas} today={today} actions={actions} />)}</ul>;
}

function Row({ t, areas, today, actions }: { t: Task; areas: Area[]; today: string; actions: TaskActions }) {
  const [editing, setEditing] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  const area = areas.find((a) => a.id === t.areaId);
  if (editing) {
    return (
      <li data-flip={t.id} className="rise py-3">
        <TaskForm edit areas={areas} initial={{ title: t.title, time: t.time ?? null, slot: t.slot, areaId: area?.id ?? null, date: t.date }}
          onCancel={() => setEditing(false)} onSubmit={(p) => { actions.update(t.id, p); setEditing(false); }} />
      </li>
    );
  }
  const later = addDays(t.date < today ? today : t.date, t.date < today ? 0 : 1);
  return (
    <li ref={row} data-flip={t.id} className="flex items-center gap-1 py-1">
      <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3">
        <input type="checkbox" className="tick" aria-label={t.title} checked={t.done} data-missed={t.date < today || undefined} onChange={(e) => actions.toggle(t.id, e.target.checked)} />
        <span className="muted w-12 shrink-0 text-sm tabular-nums">{t.time ? clock(t.time) : SLOTS.find((s) => s.v === t.slot)!.label}</span>
        <span className="min-w-0 flex-1 leading-snug">
          <span className={`strike wrap-anywhere ${t.done ? "is-done" : "font-medium"}`}>{t.title}</span>
          {area && <span className="muted mt-0.5 flex items-center gap-1.5 text-sm"><span className="dot !h-[7px] !w-[7px]" style={{ background: areaColor(area.color) }} aria-hidden />{area.name}</span>}
        </span>
      </label>
      <RowMenu name={t.title} items={[
        { label: "Ubah", onSelect: () => setEditing(true) },
        ...(t.done ? [] : [{ label: t.date < today ? "Pindahkan ke hari ini" : "Tunda sehari", onSelect: () => leaveRow(row.current, () => actions.update(t.id, { date: later })) }]),
        { label: "Hapus", danger: true, onSelect: () => leaveRow(row.current, () => actions.remove(t.id)) },
      ]} />
    </li>
  );
}
