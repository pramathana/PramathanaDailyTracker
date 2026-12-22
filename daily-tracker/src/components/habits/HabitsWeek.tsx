import { GlassCard } from "@/components/glass/GlassCard";
import { Icon } from "@/components/glass/Icon";
import { CardHead } from "@/components/ui/Card";
import { dayNumber, weekday, weekdayShort } from "@/domain/dates";
import { areaColor } from "@/lib/color";
import type { Area } from "@/lib/data/model";
import type { selectWeekTable } from "@/lib/data/selectors";

type Row = ReturnType<typeof selectWeekTable>[number];

/** Tabel tujuh hari. Hari yang sudah lewat bisa ditekan untuk mencatat susulan. */
export function HabitsWeek({ rows, dates, today, areas, onLog }: { rows: Row[]; dates: string[]; today: string; areas: Area[]; onLog: (id: string, date: string, value: number) => void }) {
  return (
    <GlassCard as="section" className="p-5">
      <CardHead title="Catatan pekan" />
      {rows.length === 0 ? <p className="muted">Belum ada kebiasaan yang berjalan di pekan ini.</p> : (
        <div className="-mx-2 overflow-x-auto px-2 pb-1">
          <table className="w-full min-w-[34rem] border-collapse">
            <thead>
              <tr className="text-sm">
                <th scope="col" className="pb-2 text-left font-medium"><span className="sr-only">Kebiasaan</span></th>
                {dates.map((d) => (
                  <th key={d} scope="col" className={`px-1 pb-2 font-medium ${d === today ? "" : "muted"}`}>{weekdayShort(d)}<span className={`block tabular-nums ${d === today ? "font-bold" : ""}`}>{dayNumber(d)}</span></th>
                ))}
                <th scope="col" className="muted pb-2 pl-3 text-right font-medium">Pekan ini</th>
                <th scope="col" className="muted pb-2 pl-3 text-right font-medium">Rangkaian</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const n = r.days.filter(Boolean).length;
                return (
                  <tr key={r.id} className="border-t border-[var(--line)]">
                    <th scope="row" className="py-2 pr-3 text-left font-medium"><span className="flex items-center gap-2.5"><span className="dot" style={{ background: areaColor(areas.find((a) => a.id === r.areaId)?.color ?? null) }} aria-hidden /><span className="wrap-anywhere leading-snug">{r.name}</span></span></th>
                    {dates.map((d, i) => (
                      <td key={d} className="px-1 py-2">
                        <button type="button" className="day-dot mx-auto" aria-pressed={r.days[i]} disabled={d > today} aria-label={`${r.name}, ${weekday(d)}`} onClick={() => onLog(r.id, d, r.days[i] ? 0 : r.target)}>
                          {r.days[i] && <span className="blip"><Icon name="check" size={17} /></span>}
                        </button>
                      </td>
                    ))}
                    <td className="whitespace-nowrap py-2 pl-3 text-right tabular-nums">{n}/{r.goal}</td>
                    <td className="whitespace-nowrap py-2 pl-3 text-right font-semibold tabular-nums">{r.streak} {r.cadence === "weekly" ? "pekan" : "hari"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
}
