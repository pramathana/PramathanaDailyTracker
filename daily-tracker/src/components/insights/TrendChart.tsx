import { GlassCard } from "@/components/glass/GlassCard";
import type { DayScore } from "@/domain/insights";

export function TrendChart({ points, title = "Tren skor" }: { points: DayScore[]; title?: string }) {
  const w = 320, h = 100, pad = 6;
  const avg = points.length ? Math.round(points.reduce((s, p) => s + p.score, 0) / points.length) : 0;
  const x = (i: number) => (points.length <= 1 ? w / 2 : pad + (i * (w - pad * 2)) / (points.length - 1));
  const y = (v: number) => h - pad - (Math.min(100, Math.max(0, v)) / 100) * (h - pad * 2);
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.score)}`).join(" ");
  const area = points.length > 1 ? `${line} L${x(points.length - 1)},${h - pad} L${x(0)},${h - pad} Z` : "";
  return (
    <GlassCard className="p-4">
      <h2 className="mb-2 text-sm font-semibold" style={{ color: "var(--fg-muted)" }}>{title}</h2>
      <svg role="img" aria-label={`${title}: rata-rata ${avg}%`} viewBox={`0 0 ${w} ${h}`} className="w-full">
        {area && <path d={area} fill="var(--accent)" fillOpacity={0.18} />}
        {line && <path d={line} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
        {points.length === 1 && <circle cx={x(0)} cy={y(points[0].score)} r={3} fill="var(--accent)" />}
      </svg>
      <p className="text-sm tabular-nums">Rata-rata {avg}%</p>
    </GlassCard>
  );
}
