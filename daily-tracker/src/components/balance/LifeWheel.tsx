import { GlassCard } from "@/components/glass/GlassCard";
import { areaColor } from "@/lib/color";

export type Area = { id: string; name: string; color: string; position: number };

const clamp = (n: number) => Math.min(100, Math.max(0, Number.isFinite(n) ? Math.round(n) : 0));

function wedge(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1} Z`;
}

export function LifeWheel({ areas, scores }: { areas: Area[]; scores: Record<string, number> }) {
  if (areas.length === 0) {
    return <GlassCard className="p-6 text-center"><p>Belum ada area hidup. Tambahkan di bawah.</p></GlassCard>;
  }
  const size = 260, c = size / 2, R = 120;
  const step = (Math.PI * 2) / areas.length;
  const label = `Roda keseimbangan: ${areas.map((a) => `${a.name} ${clamp(scores[a.id] ?? 0)}%`).join(", ")}`;
  return (
    <GlassCard as="section" className="grid items-center gap-6 p-6 sm:p-7 md:grid-cols-[19rem_minmax(0,1fr)] md:gap-12">
      <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-76">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <circle key={f} cx={c} cy={c} r={R * f} fill="none" stroke="var(--ring-track)" />
        ))}
        {areas.map((a, i) => {
          const s = clamp(scores[a.id] ?? 0);
          const a0 = -Math.PI / 2 + i * step, a1 = a0 + step;
          return (
            <g key={a.id}>
              <path d={wedge(c, c, R, a0, a1)} fill="none" stroke="var(--ring-track)" />
              {s > 0 && <path className="wedge" style={{ transformOrigin: `${c}px ${c}px`, animationDelay: `${i * 60}ms` }} d={wedge(c, c, (R * s) / 100, a0, a1)} fill={areaColor(a.color)} fillOpacity={0.9} stroke="var(--solid)" />}
            </g>
          );
        })}
      </svg>
      <ul className="divide">
        {areas.map((a) => (
          <li key={a.id} className="flex items-center gap-3 py-2.5">
            <span className="dot" style={{ background: areaColor(a.color) }} aria-hidden />
            <span className="min-w-0 flex-1 truncate">{a.name}</span>
            {scores[a.id] === undefined ? <span className="muted text-sm">Belum ada tujuan atau kebiasaan</span> : <span className="text-xl font-semibold tabular-nums tracking-tight">{clamp(scores[a.id])}%</span>}
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
