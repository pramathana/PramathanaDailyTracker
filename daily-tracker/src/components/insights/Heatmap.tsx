import { GlassCard } from "@/components/glass/GlassCard";

export function Heatmap({ cells }: { cells: { date: string; score: number | null }[] }) {
  return (
    <GlassCard className="p-4">
      <h2 className="mb-2 text-sm font-semibold" style={{ color: "var(--fg-muted)" }}>Konsistensi</h2>
      <ul className="grid grid-flow-col grid-rows-7 gap-1" style={{ width: "fit-content" }}>
        {cells.map((c) => (
          <li key={c.date} className="h-4 w-4 rounded-[4px]"
            aria-label={`${c.date}: ${c.score === null ? "tidak ada data" : `${c.score}%`}`}
            style={{ background: c.score === null ? "var(--ring-track)" : "var(--accent)", opacity: c.score === null ? 1 : 0.25 + (c.score / 100) * 0.75 }} />
        ))}
      </ul>
    </GlassCard>
  );
}
