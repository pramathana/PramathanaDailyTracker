"use client";
import { useEffect, useRef } from "react";
import { addDays, dayNumber, longDate, rangeLabel, weekdayShort } from "@/domain/dates";
import { useGlide } from "@/components/motion/useGlide";
import { DateNav } from "./DateNav";

type Props = { days: { date: string; score: number | null }[]; date: string; today: string; onPick: (date: string) => void };

/** Tujuh hari dengan cincin skor. Memilih hari mengganti isi seluruh halaman. */
export function WeekStrip({ days, date, today, onPick }: Props) {
  // panah kiri/kanan memindahkan hari; fokus mengikuti, juga saat menyeberang pekan
  const row = useGlide<HTMLDivElement>(date), moved = useRef(false);
  useEffect(() => {
    if (moved.current) row.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    moved.current = false;
  }, [date, row]);
  return (
    <section aria-label="Pilih hari" className="space-y-3">
      <DateNav label={rangeLabel(days[0].date, days[6].date)} prev="Pekan sebelumnya" next="Pekan berikutnya"
        onPrev={() => onPick(addDays(date, -7))} onNext={() => onPick(addDays(date, 7))}
        back={date === today ? undefined : { label: "Kembali ke hari ini", onClick: () => onPick(today) }} />
      <div ref={row} className="grid grid-cols-7 gap-1.5 sm:gap-2.5" onKeyDown={(e) => {
        const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
        if (!step) return;
        e.preventDefault();
        moved.current = true;
        onPick(addDays(date, step));
      }}>
        {days.map((d) => (
          <button key={d.date} type="button" className="day" aria-pressed={d.date === date} aria-current={d.date === today ? "date" : undefined}
            aria-label={`${longDate(d.date)}${d.score === null ? "" : `, skor ${d.score}%`}`} onClick={() => onPick(d.date)}>
            {d.date === date && <span className="hl" aria-hidden />}
            <span>{weekdayShort(d.date)}</span>
            <DayRing n={dayNumber(d.date)} score={d.score} today={d.date === today} />
          </button>
        ))}
      </div>
    </section>
  );
}

export function DayRing({ n, score, today }: { n: string; score: number | null; today?: boolean }) {
  const r = 17, c = 2 * Math.PI * r;
  return (
    <span className="relative grid h-10 w-10 place-items-center">
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={20} cy={20} r={r} fill="none" strokeWidth={3} stroke="var(--ring-track)" strokeOpacity={score === null ? 0.55 : 1} />
        {score !== null && score > 0 && <circle cx={20} cy={20} r={r} fill="none" strokeWidth={3} strokeLinecap="round" stroke="var(--ring, var(--done))" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} className="ring-arc" />}
      </svg>
      <span className={`text-sm tabular-nums ${today ? "font-bold underline decoration-2 underline-offset-2" : "font-semibold"}`}>{n}</span>
    </span>
  );
}
