import { GlassCard } from "@/components/glass/GlassCard";
import { CountUp } from "@/components/motion/CountUp";
import { areaColor } from "@/lib/color";
import type { AreaDay } from "@/lib/data/selectors";

const MAX_ITEMS = 4;

/** Kemajuan hari itu per area hidup. Area tanpa isi hari itu tidak ditampilkan. */
export function AreasPanel({ areas }: { areas: AreaDay[] }) {
  if (areas.length === 0) return null;
  return (
    <GlassCard as="section" className="p-5 sm:p-6">
      <h2 className="sr-only">Kemajuan per area</h2>
      <ul className="area-grid">
        {areas.map((a) => {
          const color = areaColor(a.color);
          return (
            <li key={a.id ?? "none"} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3"><h3 className="truncate font-medium">{a.name}</h3><span className="text-2xl font-semibold tabular-nums tracking-tight"><CountUp value={a.pct} /></span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: `color-mix(in oklab, ${color} 22%, transparent)` }} aria-hidden>
                <div className="grow h-full rounded-full transition-[width] duration-500" style={{ width: `${a.pct}%`, background: color }} />
              </div>
              <p className="muted mt-2 text-sm">{a.done} dari {a.total} selesai</p>
              <ul className="mt-3 hidden space-y-2 sm:block">
                {a.items.slice(0, MAX_ITEMS).map((i) => (
                  <li key={i.id} className="flex items-center gap-2.5 text-[0.9375rem]">
                    <span className="dot !h-[7px] !w-[7px]" style={{ background: color }} aria-hidden />
                    <span className={`min-w-0 flex-1 truncate ${i.done ? "muted line-through" : ""}`}>{i.title}</span>
                    {i.note && <span className="muted text-sm tabular-nums">{i.note}</span>}
                  </li>
                ))}
                {a.items.length > MAX_ITEMS && <li className="muted pl-[17px] text-sm">{a.items.length - MAX_ITEMS} lagi</li>}
              </ul>
            </li>
          );
        })}
      </ul>
    </GlassCard>
  );
}
