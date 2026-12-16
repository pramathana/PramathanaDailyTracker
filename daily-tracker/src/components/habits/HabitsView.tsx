"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { currentStreak, daysWithout } from "@/domain/streak";
import { doneDates, weekDates, type Log } from "@/domain/habits";

export type Kind = "check" | "counter" | "without";
export type HabitVM = {
  id: string; name: string; kind: Kind; target: number;
  cadence: "daily" | "weekly"; perWeek: number; startDate: string; logs: Log[];
};
export type NewHabit = {
  name: string; kind: Kind; target: number; cadence: "daily" | "weekly"; perWeek: number; areaId: string | null;
};
export type HabitActions = {
  create: (h: NewHabit) => Promise<void>;
  log: (habitId: string, date: string, value: number) => Promise<void>;
  reset: (habitId: string) => Promise<void>;
  remove: (habitId: string) => Promise<void>;
};

const DAY_LABELS = ["S", "S", "R", "K", "J", "S", "M"];

export function HabitsView({
  habits, today, actions, areas,
}: { habits: HabitVM[]; today: string; actions: HabitActions; areas: { id: string; name: string }[] }) {
  const [list, setList] = useState(habits);
  useEffect(() => setList(habits), [habits]);
  const [form, setForm] = useState<NewHabit>({ name: "", kind: "check", target: 1, cadence: "daily", perWeek: 3, areaId: null });

  function setToday(h: HabitVM, value: number) {
    const v = Math.max(0, value);
    setList((l) => l.map((x) => {
      if (x.id !== h.id) return x;
      const others = x.logs.filter((g) => g.date !== today);
      return { ...x, logs: [...others, { date: today, value: v }] };
    }));
    void actions.log(h.id, today, v);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    setForm({ ...form, name: "" });
    await actions.create({ ...form, name, target: form.kind === "counter" ? Math.max(1, form.target) : 1 });
  }

  return (
    <div className="space-y-4">
      <GlassCard className="p-4">
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
          <label className="min-w-40 flex-1 text-sm">Kebiasaan baru
            <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="text-sm">Jenis
            <select className="field" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Kind })}>
              <option value="check">Centang</option>
              <option value="counter">Hitungan</option>
              <option value="without">Hari tanpa…</option>
            </select>
          </label>
          {form.kind === "counter" && (
            <label className="w-24 text-sm">Target
              <input className="field" type="number" min={1} value={form.target}
                onChange={(e) => setForm({ ...form, target: Number(e.target.value) })} />
            </label>
          )}
          {form.kind !== "without" && (
            <label className="text-sm">Ritme
              <select className="field" value={form.cadence} onChange={(e) => setForm({ ...form, cadence: e.target.value as "daily" | "weekly" })}>
                <option value="daily">Harian</option>
                <option value="weekly">Mingguan</option>
              </select>
            </label>
          )}
          {areas.length > 0 && (
            <label className="text-sm">Area
              <select className="field" value={form.areaId ?? ""} onChange={(e) => setForm({ ...form, areaId: e.target.value || null })}>
                <option value="">—</option>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
          )}
          <button className="btn-primary">Tambah kebiasaan</button>
        </form>
      </GlassCard>

      {list.length === 0 && (
        <GlassCard className="p-6 text-center">
          <p style={{ color: "var(--fg-muted)" }}>Belum ada kebiasaan. Mulai dengan satu yang kecil.</p>
        </GlassCard>
      )}

      {list.map((h) => <HabitRow key={h.id} h={h} today={today} setToday={setToday} actions={actions}
        onRemove={() => { setList((l) => l.filter((x) => x.id !== h.id)); void actions.remove(h.id); }} />)}
    </div>
  );
}

function HabitRow({ h, today, setToday, actions, onRemove }: {
  h: HabitVM; today: string; setToday: (h: HabitVM, v: number) => void; actions: HabitActions; onRemove: () => void;
}) {
  const val = h.logs.find((l) => l.date === today)?.value ?? 0;
  const done = doneDates(h.logs, h.target);
  const cadence = h.cadence === "weekly" ? ({ type: "weekly", perWeek: h.perWeek } as const) : ({ type: "daily" } as const);
  const streak = h.kind === "without" ? 0 : currentStreak(done, today, cadence);
  const week = weekDates(today);
  const doneSet = new Set(done);

  return (
    <GlassCard as="section" className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-32 flex-1">
          <h2 className="font-medium">{h.name}</h2>
          {streak > 0 && <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
            🔥 {streak} {h.cadence === "weekly" ? "pekan" : "hari"}
          </p>}
        </div>

        {h.kind === "check" && (
          <input type="checkbox" className="h-6 w-6 accent-[var(--accent)]" aria-label={h.name}
            checked={val >= 1} onChange={(e) => setToday(h, e.target.checked ? 1 : 0)} />
        )}
        {h.kind === "counter" && (
          <div className="flex items-center gap-2">
            <button className="glass-pill" aria-label={`Kurangi ${h.name}`}
              onClick={() => { if (val > 0) setToday(h, val - 1); }}>−</button>
            <span className="min-w-14 text-center tabular-nums">{val} / {h.target}</span>
            <button className="glass-pill" aria-label={`Tambah ${h.name}`} onClick={() => setToday(h, val + 1)}>+</button>
            {val >= h.target && <span className="text-sm font-medium">Selesai</span>}
          </div>
        )}
        {h.kind === "without" && (
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">{daysWithout(h.startDate, today)} hari</span>
            <button className="glass-pill" onClick={() => void actions.reset(h.id)}>Mulai ulang</button>
          </div>
        )}
        <button className="glass-pill !px-2" aria-label={`Hapus ${h.name}`} onClick={onRemove}>✕</button>
      </div>

      {h.kind !== "without" && (
        <div className="mt-3 flex gap-1" aria-label="Pekan ini">
          {week.map((d, i) => (
            <span key={d} {...(doneSet.has(d) ? { "data-testid": "day-done" } : {})}
              className="grid h-7 w-7 place-items-center rounded-full text-xs"
              style={{
                background: doneSet.has(d) ? "var(--accent)" : "var(--ring-track)",
                color: doneSet.has(d) ? "var(--solid)" : "var(--fg-muted)",
                outline: d === today ? "2px solid var(--accent)" : undefined,
              }}>{DAY_LABELS[i]}</span>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
