"use client";
import Link from "next/link";
import { leaveRow } from "@/lib/motion";
import { GlassCard } from "@/components/glass/GlassCard";
import { IconButton } from "@/components/glass/IconButton";
import { CardHead } from "@/components/ui/Card";
import { StarterHabits } from "@/components/ui/StarterHabits";
import { clock, relativeDay, shortDate, weekday } from "@/domain/dates";
import type { Starter } from "@/domain/starters";
import type { Task } from "@/lib/data/model";
import type { DayHabit } from "@/lib/data/selectors";

/** Tugas lama tidak dipindahkan diam-diam: pengguna yang memutuskan mana yang masih penting. */
export function CarriedCard({ tasks, today, onMove, onRemove }: { tasks: Task[]; today: string; onMove: (ids: string[]) => void; onRemove: (id: string) => void }) {
  if (tasks.length === 0) return null;
  return (
    <GlassCard as="section" className="p-5">
      <CardHead title="Terbawa" count={tasks.length}>
        {tasks.length > 1 && <button className="btn-plain" onClick={() => onMove(tasks.map((t) => t.id))}>Pindahkan semua</button>}
      </CardHead>
      <ul className="divide">
        {tasks.map((t) => (
          <li key={t.id} className="flex min-h-14 items-center gap-1.5 py-1.5">
            <span className="min-w-0 flex-1 leading-snug"><span className="wrap-anywhere font-medium">{t.title}</span><span className="muted block text-sm">{dayLabel(t.date, today)}</span></span>
            <button className="btn-plain" aria-label={`Pindahkan ${t.title} ke hari ini`} onClick={(e) => leaveRow(e.currentTarget.closest("li"), () => onMove([t.id]))}>Hari ini</button>
            <IconButton icon="x" label={`Hapus ${t.title}`} onClick={(e) => leaveRow(e.currentTarget.closest("li"), () => onRemove(t.id))} />
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}

const dayLabel = (date: string, today: string) => { const r = relativeDay(date, today); return r === weekday(date) ? `${r}, ${shortDate(date)}` : r; };

export function UpcomingCard({ tasks, today }: { tasks: Task[]; today: string }) {
  return (
    <GlassCard as="section" className="p-5">
      <CardHead title="Akan datang"><Link href="/calendar" className="btn-plain">Kalender</Link></CardHead>
      {tasks.length === 0 ? <p className="muted">Tidak ada rencana dalam 7 hari ke depan.</p> : (
        <ul className="divide">
          {tasks.slice(0, 5).map((t) => (
            <li key={t.id} className="flex items-baseline gap-3 py-2.5">
              <span className="min-w-0 flex-1 wrap-anywhere font-medium leading-snug">{t.title}</span>
              <span className="muted whitespace-nowrap text-sm tabular-nums">{dayLabel(t.date, today)}{t.time ? ` ${clock(t.time)}` : ""}</span>
            </li>
          ))}
          {tasks.length > 5 && <li className="muted pt-2.5 text-sm">{tasks.length - 5} lagi di Kalender</li>}
        </ul>
      )}
    </GlassCard>
  );
}

type HabitsProps = { habits: DayHabit[]; past: boolean; existing: string[]; onLog: (id: string, value: number) => void; onAdd: (s: Starter) => void };

export function HabitsCard({ habits, past, existing, onLog, onAdd }: HabitsProps) {
  if (existing.length === 0) {
    return (
      <GlassCard as="section" className="p-5">
        <CardHead title="Mulai dengan satu kebiasaan baik" />
        <p className="muted mb-3">Ketuk yang ingin kamu jalani. Satu atau dua sudah cukup untuk pekan pertama.</p>
        <StarterHabits existing={[]} onAdd={onAdd} limit={6} single />
      </GlassCard>
    );
  }
  const daily = habits.filter((h) => h.kind === "check");
  return (
    <GlassCard as="section" className="p-5">
      <CardHead title="Kebiasaan" count={daily.length ? `${daily.filter((h) => h.done).length}/${daily.length}` : undefined}><Link href="/habits" className="btn-plain">Atur</Link></CardHead>
      <ul className="divide">
        {habits.map((h) => h.kind === "without" ? (
          <li key={h.id} className="flex min-h-14 items-center gap-3 py-2">
            <span className="min-w-0 flex-1 wrap-anywhere font-medium leading-snug">{h.name}</span><span className="whitespace-nowrap text-lg font-semibold tabular-nums">{h.streak} hari</span>
          </li>
        ) : (
          <li key={h.id}>
            <label className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
              <input type="checkbox" className="tick" aria-label={h.name} checked={h.value >= 1} data-missed={(past && h.cadence === "daily") || undefined} onChange={(e) => onLog(h.id, e.target.checked ? 1 : 0)} />
              <span className="min-w-0 flex-1 leading-snug">
                <span className={`strike wrap-anywhere ${h.done ? "is-done" : "font-medium"}`}>{h.name}</span>
                <WeekDots done={h.weekDone} goal={h.cadence === "weekly" ? h.perWeek : null} />
              </span>
            </label>
          </li>
        ))}
        {habits.length === 0 && <li className="muted py-2">Belum ada kebiasaan yang berjalan di hari ini.</li>}
      </ul>
    </GlassCard>
  );
}

export function WeekDots({ done, goal }: { done: boolean[]; goal: number | null }) {
  const n = done.filter(Boolean).length;
  return (
    <span className="mt-1.5 flex items-center gap-1">
      <span className="flex gap-1" role="img" aria-label={goal ? `${n} dari ${goal} kali pekan ini` : `${n} dari 7 hari pekan ini`}>
        {done.map((d, i) => <span key={i} className="h-2 w-2 rounded-full transition-colors duration-300" style={{ background: d ? "var(--done)" : "var(--ring-track)" }} />)}
      </span>
      {goal !== null && <span className="muted ml-1.5 text-xs tabular-nums" aria-hidden>{n} dari {goal} pekan ini</span>}
    </span>
  );
}
