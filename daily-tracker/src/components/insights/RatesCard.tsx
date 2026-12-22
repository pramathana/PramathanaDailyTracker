import { GlassCard } from "@/components/glass/GlassCard";

type Rate = { id: string; name: string; done: number; rate: number };

export function RatesCard({ rates }: { rates: Rate[] }) {
  return (
    <GlassCard as="section" className="p-5">
      <h2 className="card-title">Keberhasilan tiap kebiasaan</h2>
      <p className="muted mb-4 mt-1 text-sm">{rates.length ? "Dalam 30 hari terakhir, atau sejak kebiasaannya dimulai." : "Muncul setelah kamu punya kebiasaan."}</p>
      <ul className="space-y-3.5">
        {rates.map((r) => (
          <li key={r.id}>
            <div className="mb-1.5 flex justify-between gap-3">
              <span className="min-w-0 truncate font-medium">{r.name}</span>
              <span className="whitespace-nowrap text-sm tabular-nums"><span className="muted">{r.done} hari, </span><span className="font-semibold">{r.rate}%</span></span>
            </div>
            <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--ring-track)" }} aria-hidden>
              <div className="grow h-full rounded-full" style={{ width: `${r.rate}%`, background: "var(--sea)" }} />
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
