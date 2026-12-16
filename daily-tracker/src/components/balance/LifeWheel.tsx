import { GlassCard } from "@/components/glass/GlassCard";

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
    <GlassCard className="grid items-center gap-6 p-6 md:grid-cols-[auto_1fr]">
      <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-72">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <circle key={f} cx={c} cy={c} r={R * f} fill="none" stroke="var(--ring-track)" />
        ))}
        {areas.map((a, i) => {
          const s = clamp(scores[a.id] ?? 0);
          const a0 = -Math.PI / 2 + i * step, a1 = a0 + step;
          return (
            <g key={a.id}>
              <path d={wedge(c, c, R, a0, a1)} fill="none" stroke="var(--ring-track)" />
              {s > 0 && <path d={wedge(c, c, (R * s) / 100, a0, a1)} fill={a.color} fillOpacity={0.75} stroke="var(--solid)" />}
            </g>
          );
        })}
      </svg>
      <ul className="space-y-2">
        {areas.map((a) => (
          <li key={a.id} className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ background: a.color }} aria-hidden />
            <span className="flex-1">{a.name}</span>
            <span className="tabular-nums font-medium">{clamp(scores[a.id] ?? 0)}%</span>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
