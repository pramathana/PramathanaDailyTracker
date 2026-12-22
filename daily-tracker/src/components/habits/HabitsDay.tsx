"use client";
import { useRef, useState } from "react";
import { leaveRow } from "@/lib/motion";
import { GlassCard } from "@/components/glass/GlassCard";
import { Icon } from "@/components/glass/Icon";
import { RowMenu } from "@/components/ui/RowMenu";
import { WeekDots } from "@/components/today/SideCards";
import { areaColor } from "@/lib/color";
import type { Area, HabitPatch } from "@/lib/data/model";
import type { DayHabit } from "@/lib/data/selectors";
import { HabitForm, type HabitInput } from "./HabitForm";

export type HabitActions = {
  create: (h: HabitInput) => void; update: (id: string, p: HabitPatch) => void; log: (id: string, value: number) => void;
  reset: (id: string) => void; remove: (id: string) => void;
};
export type HabitRow = DayHabit & { areaId: string | null };
type Props = { habits: HabitRow[]; areas: Area[]; past: boolean; actions: HabitActions };

/** Satu kolom per area hidup, seperti rutinitas: semuanya bisa dicentang tanpa membuka apa pun. */
export function HabitsDay({ habits, areas, past, actions }: Props) {
  const known = new Set(areas.map((a) => a.id));
  const groups = [...areas, null].map((a) => ({ area: a, rows: habits.filter((h) => (h.areaId && known.has(h.areaId) ? h.areaId : null) === (a?.id ?? null)) })).filter((g) => g.rows.length > 0);
  return (
    <div className={`gap-4 md:columns-2 ${groups.length > 2 ? "lg:columns-3" : ""}`}>
      {groups.map(({ area, rows }) => {
        const daily = rows.filter((h) => h.kind !== "without");
        return (
          <GlassCard key={area?.id ?? "none"} as="section" className="mb-4 break-inside-avoid p-5">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="dot" style={{ background: areaColor(area?.color ?? null) }} aria-hidden /><h2 className="card-title min-w-0 flex-1 truncate">{area?.name ?? "Tanpa area"}</h2>
              {daily.length > 0 && <span className="muted text-sm tabular-nums">{daily.filter((h) => h.done).length}/{daily.length}</span>}
            </div>
            <ul className="divide">{rows.map((h) => <Row key={h.id} h={h} areas={areas} past={past} actions={actions} />)}</ul>
            <AddRow area={area} areas={areas} onCreate={actions.create} />
          </GlassCard>
        );
      })}
    </div>
  );
}

function AddRow({ area, areas, onCreate }: { area: Area | null; areas: Area[]; onCreate: (h: HabitInput) => void }) {
  const [open, setOpen] = useState(false);
  if (open) return <div className="rise pt-3"><HabitForm autoFocus areas={areas} areaId={area?.id ?? null} onCancel={() => setOpen(false)} onSubmit={(h) => { onCreate(h); setOpen(false); }} /></div>;
  return <button className="mt-1 min-h-11 w-full rounded-2xl text-center font-medium hover:bg-[var(--accent-soft)]" aria-label={`Tambah kebiasaan di ${area?.name ?? "Tanpa area"}`} onClick={() => setOpen(true)}>+ Tambah kebiasaan</button>;
}

function Row({ h, areas, past, actions }: { h: HabitRow; areas: Area[]; past: boolean; actions: HabitActions }) {
  const [editing, setEditing] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  if (editing) {
    return (
      <li className="rise py-3">
        <HabitForm initial={h} areas={areas} onCancel={() => setEditing(false)}
          onSubmit={({ name, target, cadence, perWeek, areaId }) => { actions.update(h.id, { name, target, cadence, perWeek, areaId }); setEditing(false); }} />
      </li>
    );
  }
  const without = h.kind === "without", counter = h.kind === "counter";
  return (
    <li ref={row} className="flex items-center gap-1.5 py-1.5">
      <label className={`flex min-h-12 min-w-0 flex-1 items-center gap-3 ${without ? "" : "cursor-pointer"}`}>
        {!without && (
          <input type="checkbox" className="tick" aria-label={h.name} checked={h.done} data-missed={(past && h.cadence === "daily") || undefined}
            onChange={(e) => actions.log(h.id, e.target.checked ? h.target : 0)} />
        )}
        <span className="min-w-0 flex-1 leading-snug">
          <span className={`strike wrap-anywhere ${h.done && !without ? "is-done" : "font-medium"}`}>{h.name}</span>
          {without ? <span className="muted block text-sm">Bertahan {h.streak} hari</span> : <WeekDots done={h.weekDone} goal={h.cadence === "weekly" ? h.perWeek : null} />}
        </span>
      </label>
      {counter && (
        <span className="flex items-center">
          <button className="icon-btn !w-8" aria-label={`Kurangi ${h.name}`} disabled={h.value === 0} onClick={() => actions.log(h.id, h.value - 1)}><Icon name="minus" size={17} /></button>
          <span className="text-sm font-medium tabular-nums">{h.value}/{h.target}</span>
          <button className="icon-btn !w-8" aria-label={`Tambah ${h.name}`} onClick={() => actions.log(h.id, h.value + 1)}><Icon name="plus" size={17} /></button>
        </span>
      )}
      {!without && h.streak > 1 && (
        <span className={`${counter ? "hidden sm:flex" : "flex"} items-center gap-0.5 text-sm font-semibold tabular-nums`} title={`Rangkaian ${h.streak} ${h.cadence === "weekly" ? "pekan" : "hari"}`}>
          <span style={{ color: "var(--warm)" }}><Icon name="flame" size={17} /></span>{h.streak}<span className="sr-only"> {h.cadence === "weekly" ? "pekan" : "hari"} berturut-turut</span>
        </span>
      )}
      <RowMenu name={h.name} items={[
        { label: "Ubah", onSelect: () => setEditing(true) },
        ...(without ? [{ label: "Mulai ulang hitungan", onSelect: () => actions.reset(h.id) }] : []),
        { label: "Hapus", danger: true, onSelect: () => leaveRow(row.current, () => actions.remove(h.id)) },
      ]} />
    </li>
  );
}
