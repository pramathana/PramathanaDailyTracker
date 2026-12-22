import { GlassCard } from "@/components/glass/GlassCard";
import { SegmentBar, Tile } from "@/components/ui/Card";
import { CountUp } from "@/components/motion/CountUp";
import { energyLevel } from "@/components/ui/mood";
import { areaColor } from "@/lib/color";
import type { selectWeekSummary } from "@/lib/data/selectors";

export function WeekSummary({ s }: { s: ReturnType<typeof selectWeekSummary> }) {
  return (
    <GlassCard as="section" className="grid gap-x-10 gap-y-6 p-6 sm:p-7 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div>
        <h2 className="font-medium">Skor 7 hari terakhir</h2>
        <p className="display mt-3 text-7xl tabular-nums">{s.average === null ? "–" : <CountUp value={s.average} />}</p>
        <p className="muted mt-3">{s.average === null ? "Muncul setelah ada tugas atau kebiasaan harian." : `${s.done} hal selesai, ${s.fullDays} hari penuh.`}</p>
      </div>
      <div className="min-w-0">
        <dl className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Tile label="Hal selesai" value={s.done} />
          <Tile label="Hari penuh" value={`${s.fullDays}/7`} />
          <Tile label={s.best ? `Rangkaian ${s.best.name}` : "Rangkaian"} value={s.best ? `${s.best.streak} ${s.best.unit}` : "–"} />
          <Tile label="Energi" value={s.energy === null ? "–" : `${energyLevel(s.energy)} dari 5`} />
        </dl>
        <SegmentBar max={Math.max(1, s.done)} segments={s.areas.map((a) => ({ id: a.id ?? "none", label: a.name, value: a.done, color: areaColor(a.color) }))} />
      </div>
    </GlassCard>
  );
}
