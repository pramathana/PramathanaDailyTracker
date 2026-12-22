"use client";
import { useState } from "react";
import { CountUp } from "@/components/motion/CountUp";
import { Stones, STONE_COLOR } from "@/components/ui/Stones";
import { longDate, relativeDay, weekday } from "@/domain/dates";
import { dayMessage } from "@/domain/dashboard";
import { areaColor } from "@/lib/color";
import { greeting } from "@/lib/greeting";
import type { Stone } from "@/lib/data/selectors";

type Props = {
  date: string; today: string; hour: number; name: string; score: number; done: number; total: number; stones: Stone[]; onName: (name: string) => void;
};

/** Nama hari, tumpukan batu yang terisi seiring selesai, lalu persen dan rinciannya. */
export function Hero({ date, today, hour, name, score, done, total, stones, onName }: Props) {
  const rel = relativeDay(date, today);
  const isToday = date === today;
  return (
    <section className="glass grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-5 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_14rem_minmax(0,1fr)]" aria-labelledby="hari">
      <div className="col-span-2 min-w-0 md:col-span-1">
        <h1 id="hari" key={date} className="rise display text-5xl sm:text-6xl">{weekday(date)}</h1>
        <p className="muted mt-3 text-lg">{longDate(date).split(", ")[1]}{!isToday && rel !== weekday(date) ? `, ${rel.toLowerCase()}` : ""}</p>
        {isToday && <p className="mt-4 max-w-sm leading-snug">{greeting(hour)}{name ? `, ${name}` : ""}. {dayMessage(done, total, hour)}</p>}
        {isToday && !name && <NameForm onSave={onName} />}
      </div>
      <div className="order-last w-32 justify-self-end sm:w-44 md:order-none md:w-full md:justify-self-auto"><Stones stones={stones} /></div>
      <div className="min-w-0 md:pl-4">
        <div role="progressbar" aria-label={isToday ? "Skor hari ini" : "Skor hari itu"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}>
          <p className="display text-6xl tabular-nums sm:text-7xl"><CountUp value={score} /></p>
        </div>
        <p className="muted mt-3">{total === 0 ? "Belum ada yang dinilai" : done === total ? `Semua ${total} selesai` : `${done} dari ${total} selesai, ${total - done} belum`}</p>
        <ul className="mt-4 space-y-2">
          {stones.map((s) => (
            <li key={s.key} className={`flex items-center gap-2.5 ${s.total === 0 ? "muted" : ""}`}>
              <span className="dot" style={{ background: areaColor(STONE_COLOR[s.key]) }} aria-hidden /><span className="flex-1">{s.label}</span>
              <span className="tabular-nums">{s.done}/{s.total}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function NameForm({ onSave }: { onSave: (name: string) => void }) {
  const [v, setV] = useState("");
  return (
    <form className="mt-5 flex max-w-sm items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onSave(v.trim()); }}>
      <label className="flex-1 text-sm">Mau dipanggil siapa?
        <input className="field" value={v} maxLength={80} autoComplete="given-name" onChange={(e) => setV(e.target.value)} />
      </label>
      <button className="btn-primary">Simpan nama</button>
    </form>
  );
}
