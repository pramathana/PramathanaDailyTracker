"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/data/store";
import { selectDay, selectWeekStrip, selectWeekTable } from "@/lib/data/selectors";
import { longDate, weekday } from "@/domain/dates";
import { weekDates } from "@/domain/habits";
import { availableStarters, starterToHabit } from "@/domain/starters";
import { GlassCard } from "@/components/glass/GlassCard";
import { Collapse } from "@/components/motion/Collapse";
import { Slide } from "@/components/motion/Slide";
import { AddButton, CardHead } from "@/components/ui/Card";
import { Choice } from "@/components/ui/Choice";
import { StarterHabits } from "@/components/ui/StarterHabits";
import { WeekStrip } from "@/components/ui/WeekStrip";
import { HabitForm } from "@/components/habits/HabitForm";
import { HabitsDay } from "@/components/habits/HabitsDay";
import { HabitsWeek } from "@/components/habits/HabitsWeek";

type View = "day" | "week" | "ideas";
const VIEWS: View[] = ["day", "week", "ideas"];

export default function HabitsPage() {
  const { data, today, actions } = useStore();
  const names = data.habits.map((h) => h.name);
  const ideas = availableStarters(names);
  const [chosen, setView] = useState<View | null>(null);
  const view = chosen ?? (names.length === 0 ? "ideas" : "day"); // pengguna baru langsung melihat ide
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? today;
  const areas = useMemo(() => [...data.areas].sort((a, b) => a.position - b.position), [data.areas]);
  const strip = useMemo(() => selectWeekStrip(data, date, today), [data, date, today]);
  const areaOf = new Map(data.habits.map((h) => [h.id, h.areaId]));
  const rows = selectDay(data, date, today).habits.map((h) => ({ ...h, areaId: areaOf.get(h.id) ?? null }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Kebiasaan{view === "day" && <span className="muted ml-3 text-lg font-normal">{date === today ? "hari ini" : `${weekday(date)}, ${longDate(date).split(", ")[1]}`}</span>}</h1>
        <div className="flex items-center gap-2">
          <Choice kind="bar" label="Tampilan" value={view} onChange={setView}
            options={[{ v: "day", label: "Hari" }, { v: "week", label: "Pekan" }, { v: "ideas", label: "Ide", text: <>Ide <span className="opacity-70">{ideas.length}</span></> }]} />
          <AddButton label="Buat kebiasaan sendiri" open={adding} onClick={() => setAdding(!adding)} />
        </div>
      </div>
      <Collapse open={adding}>
        <GlassCard as="section" className="mx-auto max-w-xl p-5">
          <CardHead title="Kebiasaan baru" />
          <HabitForm autoFocus areas={areas} onSubmit={(h) => { actions.createHabit(h); setAdding(false); setView("day"); }} onCancel={() => setAdding(false)} />
        </GlassCard>
      </Collapse>
      {view !== "ideas" && <WeekStrip days={strip} date={date} today={today} onPick={(d) => setPicked(d === today ? null : d)} />}
      <Slide order={`${VIEWS.indexOf(view)} ${date}`}>
      {view === "day" && (rows.length > 0
        ? <HabitsDay key={date} habits={rows} areas={areas} past={date < today}
            actions={{ create: actions.createHabit, update: actions.updateHabit, log: (id, v) => actions.logHabit(id, date, v), reset: actions.resetWithout, remove: actions.deleteHabit }} />
        : <GlassCard className="p-8 text-center"><p className="muted">{date > today ? "Hari ini belum tiba, jadi belum ada yang bisa dicatat." : "Belum ada kebiasaan. Mulai dengan satu yang kecil dari tab Ide."}</p></GlassCard>)}
      {view === "week" && <HabitsWeek rows={selectWeekTable(data, date, today)} dates={weekDates(date)} today={today} areas={areas} onLog={actions.logHabit} />}
      {view === "ideas" && (
        <GlassCard as="section" className="p-5">
          <CardHead title="Ide kebiasaan baik" />
          {ideas.length === 0 ? <p className="muted">Semua ide sudah kamu pakai.</p>
            : <><p className="muted mb-4">Ketuk yang ingin kamu jalani. Satu atau dua sudah cukup untuk pekan pertama.</p>
                <StarterHabits existing={names} onAdd={(s) => { actions.createHabit(starterToHabit(s, data.areas)); setView("ideas"); }} /></>}
        </GlassCard>
      )}
      </Slide>
    </div>
  );
}
