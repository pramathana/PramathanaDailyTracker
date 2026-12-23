"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/data/store";
import { selectAreasDay, selectDay, selectOverdue, selectStones, selectUpcoming, selectWeekStrip } from "@/lib/data/selectors";
import { hourIn, slotOf } from "@/domain/dashboard";
import { needsBackup } from "@/domain/backup";
import { starterToHabit } from "@/domain/starters";
import { downloadJson } from "@/lib/download";
import { Slide } from "@/components/motion/Slide";
import { WeekStrip } from "@/components/ui/WeekStrip";
import { BackupReminder } from "@/components/ui/BackupReminder";
import { Hero } from "@/components/today/Hero";
import { AreasPanel } from "@/components/today/AreasPanel";
import { ScheduleCard } from "@/components/today/ScheduleCard";
import { TrackersCard } from "@/components/today/TrackersCard";
import { CarriedCard, HabitsCard, UpcomingCard } from "@/components/today/SideCards";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function TodayPage() {
  return <Suspense><Planner /></Suspense>;
}

function Planner() {
  const asked = useSearchParams()?.get("tanggal"); // dibuka dari Kalender
  const { data, today, actions, sync, backupAt, exportJson } = useStore();
  const [picked, setPicked] = useState<string | null>(asked && DATE.test(asked) ? asked : null); // null = ikut hari ini, termasuk saat tengah malam lewat
  const [openedAt] = useState(() => Date.now());
  const date = picked ?? today;
  const isToday = date === today, future = date > today;

  const day = useMemo(() => selectDay(data, date, today), [data, date, today]);
  const view = useMemo(() => ({
    stones: selectStones(data, date, today), areas: selectAreasDay(data, date, today), strip: selectWeekStrip(data, date, today), upcoming: selectUpcoming(data, date > today ? date : today),
  }), [data, date, today]);
  const recordedDays = useMemo(() => new Set([...data.logs, ...data.checkins, ...data.tasks.filter((t) => t.done)].map((x) => x.date)).size, [data]);
  const areas = useMemo(() => [...data.areas].sort((a, b) => a.position - b.position), [data.areas]);
  const hour = hourIn(data.profile.tz);
  const log = (id: string, v: number) => actions.logHabit(id, date, Math.max(0, v));

  return (
    <div className="space-y-4">
      <Hero date={date} today={today} hour={hour} name={data.profile.displayName} score={day.score} done={day.done} total={day.total} stones={view.stones}
        onName={(displayName) => actions.updateProfile({ ...data.profile, displayName })} />
      <WeekStrip days={view.strip} date={date} today={today} onPick={(d) => setPicked(d === today ? null : d)} />
      <Slide order={date} className="space-y-4">
      <AreasPanel areas={view.areas} />
      {/* key: formulir yang terbuka tidak boleh terbawa ke tanggal lain. Di HP kolom dilebur supaya "Akan datang" bisa turun ke akhir. */}
      <div key={date} className="grid grid-cols-1 items-start gap-4 *:min-w-0 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_0.95fr]">
        <div className="contents md:row-span-2 md:block md:space-y-4 lg:row-span-1">
          <ScheduleCard date={date} today={today} slot={isToday ? slotOf(hour) : "morning"} tasks={day.tasks} areas={areas}
            actions={{ add: actions.addTask, toggle: actions.toggleTask, update: actions.updateTask, remove: actions.deleteTask }} />
          <div className="order-last"><UpcomingCard tasks={view.upcoming} today={today} /></div>
        </div>
        {!future && (
          <div className="space-y-4 lg:order-last">
            {isToday && <CarriedCard tasks={selectOverdue(data, today)} today={today} onMove={(ids) => actions.moveTasks(ids, today)} onRemove={actions.deleteTask} />}
            <HabitsCard habits={day.habits.filter((h) => h.kind !== "counter")} past={date < today} existing={data.habits.map((h) => h.name)}
              onLog={log} onAdd={(s) => actions.createHabit(starterToHabit(s, data.areas))} />
          </div>
        )}
        {!future && (
          <TrackersCard counters={day.habits.filter((h) => h.kind === "counter")} checkin={data.checkins.find((c) => c.date === date) ?? null}
            onLog={log} onCheckin={(p) => actions.setCheckin(p, date)} />
        )}
      </div>
      </Slide>
      {needsBackup({ recordedDays, synced: sync.config !== null, backupAt, now: openedAt }) && <BackupReminder days={recordedDays} onBackup={() => downloadJson(exportJson())} onGoogle={sync.signInGoogle} />}
    </div>
  );
}
