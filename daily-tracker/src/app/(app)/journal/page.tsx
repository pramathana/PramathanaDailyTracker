"use client";
import { useState } from "react";
import { useStore } from "@/lib/data/store";
import { selectJournal } from "@/lib/data/selectors";
import { longDate, relativeDay, shortDate, weekday } from "@/domain/dates";
import { GlassCard } from "@/components/glass/GlassCard";
import { Slide } from "@/components/motion/Slide";
import { useGlide } from "@/components/motion/useGlide";
import { CardHead } from "@/components/ui/Card";
import { BreatheCard } from "@/components/ui/BreatheCard";
import { moodLabel } from "@/components/ui/mood";
import { JournalPage } from "@/components/journal/Page";

const PAGE = 8;

export default function JournalScreen() {
  const { data, today, actions } = useStore();
  const [date, setDate] = useState(today);
  const leaves = useGlide<HTMLUListElement>(date);
  const [shown, setShown] = useState(PAGE);
  const entries = selectJournal(data).filter((e) => e.date !== today);
  const now = data.checkins.find((c) => c.date === today);
  const list = [{ date: today, note: now?.note ?? "", mood: now?.mood ?? null }, ...entries];
  return (
    <div className="space-y-4">
      <h1 className="page-title">Jurnal</h1>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="order-last space-y-4 lg:order-none">
          <GlassCard as="section" className="p-4">
            <CardHead title="Lembar" count={entries.length + (now?.note ? 1 : 0)} />
            <ul ref={leaves} className="space-y-1.5">
              {list.slice(0, shown).map((e) => {
                const on = e.date === date, rel = relativeDay(e.date, today);
                return (
                  <li key={e.date}>
                    <button type="button" aria-pressed={on} aria-label={`Buka ${longDate(e.date)}`} onClick={() => setDate(e.date)} className={`leaf ${on ? "is-on" : ""}`}>
                      {on && <span className="hl" aria-hidden />}
                      <span className="flex justify-between gap-3"><span className="font-semibold">{rel === weekday(e.date) ? shortDate(e.date) : rel}</span><span className="text-sm opacity-80">{moodLabel(e.mood) ?? ""}</span></span>
                      <span className="mt-0.5 line-clamp-2 wrap-anywhere text-sm opacity-80">{e.note || (e.date === today ? "Belum ditulis" : "Tanpa catatan")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {list.length > shown && <button className="btn-plain mt-3 w-full" onClick={() => setShown(shown + 4 * PAGE)}>Tampilkan yang lebih lama</button>}
          </GlassCard>
          <BreatheCard />
        </div>
        <Slide order={date} className="min-w-0"><JournalPage key={date} date={date} entry={data.checkins.find((c) => c.date === date) ?? null} onSave={(p) => actions.setCheckin(p, date)} /></Slide>
      </div>
    </div>
  );
}
