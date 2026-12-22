"use client";
import { GlassCard } from "@/components/glass/GlassCard";
import { Icon, habitIcon } from "@/components/glass/Icon";
import { IconButton } from "@/components/glass/IconButton";
import { CardHead } from "@/components/ui/Card";
import { Choice } from "@/components/ui/Choice";
import { LEVELS, MOODS, energyLevel, moodLabel } from "@/components/ui/mood";
import type { Checkin } from "@/lib/data/model";
import type { DayHabit } from "@/lib/data/selectors";

type Props = {
  counters: DayHabit[]; checkin: Checkin | null; onLog: (id: string, value: number) => void;
  onCheckin: (p: Partial<Pick<Checkin, "energy" | "mood" | "note">>) => void;
};
const MAX_UNITS = 12;

/** Hitungan (air, halaman), suasana hati, energi, dan satu hal yang disyukuri. */
export function TrackersCard({ counters, checkin, onLog, onCheckin }: Props) {
  const level = energyLevel(checkin?.energy ?? null), note = checkin?.note ?? "";
  return (
    <GlassCard as="section" className="p-5">
      <CardHead title="Pelacak" count={counters.length ? `${counters.filter((c) => c.done).length}/${counters.length}` : undefined} />
      <div className="space-y-5">
        {counters.map((c) => <Counter key={c.id} c={c} onLog={(v) => onLog(c.id, v)} />)}
        <div>
          <Head title="Suasana hati" value={moodLabel(checkin?.mood ?? null)} />
          <Choice kind="boxes" label="Suasana hati" options={MOODS} value={checkin?.mood ?? null} onChange={(mood) => onCheckin({ mood })} />
        </div>
        <div>
          <Head title="Energi" value={level && `${level} dari 5`} />
          <Choice kind="boxes" label="Energi" options={LEVELS.map((v) => ({ v, label: `Energi ${v}`, text: v }))} value={level} onChange={(v) => onCheckin({ energy: v * 20 })} />
        </div>
        <label className="block font-medium">Satu hal yang disyukuri
          <textarea key={note} defaultValue={note} rows={2} maxLength={2000} placeholder="Tulis singkat saja" className="field resize-none [field-sizing:content]"
            onBlur={(e) => { const v = e.target.value.trim(); if (v !== note) onCheckin({ note: v }); }} />
        </label>
      </div>
    </GlassCard>
  );
}

const Head = ({ title, value }: { title: string; value: string | null | undefined | 0 }) => (
  <div className="mb-2 flex justify-between gap-3"><span className="font-medium">{title}</span><span className="muted text-sm">{value || "Belum diisi"}</span></div>
);

function Counter({ c, onLog }: { c: DayHabit; onLog: (v: number) => void }) {
  const drop = habitIcon(c.name, c.kind) === "drop";
  return (
    <div>
      <div className="flex items-center gap-1">
        <h3 className="min-w-0 flex-1 wrap-anywhere font-medium leading-snug">{c.name}</h3>
        <IconButton icon="minus" label={`Kurangi ${c.name}`} disabled={c.value === 0} onClick={() => onLog(c.value - 1)} />
        <span className="text-sm font-medium tabular-nums">{c.value} dari {c.target}</span>
        <IconButton icon={c.done ? "check" : "plus"} label={`Tambah ${c.name}`} onClick={() => onLog(c.value + 1)} />
      </div>
      {c.target <= MAX_UNITS && (
        <div className="flex gap-0.5">
          {Array.from({ length: c.target }, (_, i) => {
            const on = i < c.value;
            return (
              <button key={i} type="button" className="unit" tabIndex={-1} aria-hidden onClick={() => onLog(c.value === i + 1 ? i : i + 1)}>
                {drop ? <span key={String(on)} className="blip" style={{ opacity: on ? 1 : 0.4, animationDelay: `${i * 28}ms` }}><Icon name="drop" size={24} fill={on} /></span>
                  : <span className="h-2.5 w-full rounded-full transition-colors duration-300" style={{ background: on ? "var(--sea)" : "var(--ring-track)" }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
