import { GlassCard } from "@/components/glass/GlassCard";
import { clock, dayNumber, longDate, weekdayShort } from "@/domain/dates";
import { areaColor } from "@/lib/color";
import type { Area } from "@/lib/data/model";
import type { MonthCell } from "@/lib/data/selectors";

const MAX = 2;

export function MonthGrid({ cells, areas, date, today, onPick }: { cells: MonthCell[]; areas: Area[]; date: string; today: string; onPick: (d: string) => void }) {
  const colorOf = (id: string | null) => areaColor(areas.find((a) => a.id === id)?.color ?? null);
  return (
    <GlassCard as="section" className="p-3 sm:p-5">
      <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2" aria-hidden>
        {cells.slice(0, 7).map((c) => <span key={c.date} className="py-1 text-center text-sm font-medium">{weekdayShort(c.date)}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {cells.map((c) => {
          const parts = [longDate(c.date), c.tasks.length ? `${c.tasks.length} tugas` : "", c.score === null ? "" : `skor ${c.score}%`, c.note ? "ada catatan" : ""];
          return (
            <button key={c.date} type="button" aria-label={parts.filter(Boolean).join(", ")} aria-pressed={c.date === date} onClick={() => onPick(c.date)} className={`cell ${c.inMonth ? "" : "is-out"}`}>
              <span className="flex items-center justify-between">
                <span className={`grid h-7 min-w-7 place-items-center rounded-full text-sm font-semibold tabular-nums ${c.date === today ? "bg-[var(--ink)] text-[var(--on-ink)]" : ""}`}>{dayNumber(c.date)}</span>
                {c.score !== null && <span className="muted hidden text-xs tabular-nums sm:inline">{c.score}%</span>}
              </span>
              <span className="hidden w-full flex-col gap-1 sm:flex">
                {c.tasks.slice(0, MAX).map((t) => (
                  <span key={t.id} className="event" style={{ "--c": colorOf(t.areaId) } as React.CSSProperties}>
                    <span className={`truncate ${t.done ? "line-through" : ""}`}>{t.time ? `${clock(t.time)} ` : ""}{t.title}</span>
                  </span>
                ))}
                {c.tasks.length > MAX && <span className="muted px-1 text-xs">{c.tasks.length - MAX} lagi</span>}
              </span>
              <span className="flex h-2 justify-center gap-0.5 sm:hidden">
                {c.tasks.slice(0, 3).map((t) => <span key={t.id} className="h-1.5 w-1.5 rounded-full" style={{ background: colorOf(t.areaId) }} />)}
              </span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}
