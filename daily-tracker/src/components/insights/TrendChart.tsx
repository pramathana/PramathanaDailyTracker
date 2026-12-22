"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { longDate, shortDate } from "@/domain/dates";
import { average, type TrendPoint } from "@/domain/insights";

/** Garis skor harian. Hari tanpa data memutus garis, tidak digambar sebagai 0%. */
export function TrendChart({ points, title = "Tren skor" }: { points: TrendPoint[]; title?: string }) {
  const [at, setAt] = useState<number | null>(null);
  const avg = average(points.map((p) => p.score));
  const x = (i: number) => (points.length <= 1 ? 50 : (i * 100) / (points.length - 1));
  const y = (v: number) => 100 - v;

  const runs: { x: number; y: number }[][] = [];
  points.forEach((p, i) => {
    if (p.score === null) return;
    if (i === 0 || points[i - 1].score === null) runs.push([]);
    runs.at(-1)!.push({ x: x(i), y: y(p.score) });
  });
  const line = (r: { x: number; y: number }[]) => r.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join("");
  const shown = at === null ? null : points[at];
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setAt(Math.round(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * (points.length - 1)));
  };

  return (
    <GlassCard as="section" className="flex flex-col p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="card-title">{title}</h2>
        <p className="muted text-sm tabular-nums" aria-hidden>
          {shown ? `${shortDate(shown.date)}: ${shown.score === null ? "tidak ada data" : `${shown.score}%`}` : avg === null ? "" : `Rata-rata ${avg}%`}
        </p>
      </div>
      <div className="mt-auto grid grid-cols-[auto_1fr] gap-x-2">
        <div className="muted relative w-9 text-right text-xs tabular-nums" aria-hidden>
          {[100, 50, 0].map((v) => <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - v}%` }}>{v}%</span>)}
        </div>
        <div className="relative h-36 touch-pan-y" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setAt(null)}>
          <svg role="img" aria-label={`${title}: ${avg === null ? "belum ada data" : `rata-rata ${avg}%`}`} viewBox="0 0 100 100" preserveAspectRatio="none" className="draw absolute inset-0 h-full w-full overflow-visible">
            {[0, 50, 100].map((v) => <line key={v} x1={0} x2={100} y1={v} y2={v} stroke="var(--ring-track)" vectorEffect="non-scaling-stroke" />)}
            {at !== null && <line x1={x(at)} x2={x(at)} y1={0} y2={100} stroke="var(--fg-muted)" vectorEffect="non-scaling-stroke" />}
            {runs.filter((r) => r.length > 1).map((r) => (
              <g key={r[0].x}>
                <path d={`${line(r)}L${r.at(-1)!.x},100L${r[0].x},100Z`} fill="var(--sea)" fillOpacity={0.14} />
                <path d={line(r)} fill="none" stroke="var(--sea)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>
          {runs.filter((r) => r.length === 1).map(([p]) => <Dot key={p.x} {...p} />)}
          {shown && shown.score !== null && <Dot x={x(at!)} y={y(shown.score)} />}
          {avg === null && <p className="muted absolute inset-0 grid place-items-center text-center text-sm">Muncul setelah ada tugas atau kebiasaan harian.</p>}
        </div>
        <span />
        <div className="muted mt-3 flex justify-between text-xs" aria-hidden>
          {points.length > 1 && <><span>{shortDate(points[0].date)}</span><span>Hari ini</span></>}
        </div>
      </div>
      <ul className="sr-only">
        {points.map((p) => p.score !== null && <li key={p.date}>{longDate(p.date)}: {p.score}%</li>)}
      </ul>
    </GlassCard>
  );
}

const Dot = ({ x, y }: { x: number; y: number }) => (
  <span className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${x}%`, top: `${y}%`, background: "var(--sea)", boxShadow: "0 0 0 2px var(--solid)" }} aria-hidden />
);
