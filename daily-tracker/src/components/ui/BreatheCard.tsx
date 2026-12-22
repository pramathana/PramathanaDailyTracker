"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";

const PHASES = [{ label: "Tarik napas", scale: 1.3 }, { label: "Tahan", scale: 1.3 }, { label: "Buang napas", scale: 0.85 }];
const PHASE_SEC = 4;
const TOTAL = 60;

export function BreatheCard() {
  const [t, setT] = useState<number | null>(null); // detik berjalan; null = berhenti
  const running = t !== null && t < TOTAL;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT((x) => (x === null ? null : x + 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  const phase = running ? PHASES[Math.floor(t / PHASE_SEC) % PHASES.length] : null;
  return (
    <GlassCard as="section" className="flex flex-1 flex-col items-center p-5 text-center">
      <h2 className="card-title self-start">Napas satu menit</h2>
      <div className="grid flex-1 place-items-center py-5"><div className="orb" style={{ transform: `scale(${phase?.scale ?? 1})` }} aria-hidden /></div>
      <div role="status" className="mb-2 min-h-6 text-sm">
        {phase ? <span className="font-medium">{phase.label}</span> : <span className="muted">{t === null ? "Jeda sebentar, ikuti gelembungnya." : "Selesai. Semoga lebih ringan."}</span>}
      </div>
      <button className="btn-plain !px-6" onClick={() => setT(running ? null : 0)}>{running ? "Berhenti" : "Mulai"}</button>
    </GlassCard>
  );
}
