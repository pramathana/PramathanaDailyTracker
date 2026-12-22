"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Choice } from "@/components/ui/Choice";
import { LEVELS, MOODS, energyLevel } from "@/components/ui/mood";
import { longDate } from "@/domain/dates";
import { MAX_NOTE, type Checkin } from "@/lib/data/model";

type Patch = Partial<Pick<Checkin, "energy" | "mood" | "note">>;
const PAUSE = 800;

/** Satu lembar per hari. Tersimpan sendiri saat berhenti mengetik, saat keluar kolom, dan saat halaman ditutup. */
export function JournalPage({ date, entry, onSave }: { date: string; entry: Checkin | null; onSave: (p: Patch) => void }) {
  const [text, setText] = useState(entry?.note ?? "");
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const save = useRef(onSave);
  useEffect(() => { save.current = onSave; });
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (pending.current === null) return;
    save.current({ note: pending.current.trim() });
    pending.current = null;
  }, []);
  // pindah lembar memicu cleanup; menutup tab atau memuat halaman lain hanya memicu pagehide
  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, [flush]);
  return (
    <article className="sheet p-6 sm:p-9">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{longDate(date)}</h2>
      <div className="mt-5 grid gap-4 border-b border-[var(--line)] pb-6 sm:grid-cols-2">
        <div><p className="mb-2 text-sm font-medium">Suasana hati</p><Choice kind="boxes" label="Suasana hati" options={MOODS} value={entry?.mood ?? null} onChange={(mood) => onSave({ mood })} /></div>
        <div><p className="mb-2 text-sm font-medium">Energi</p><Choice kind="boxes" label="Energi" options={LEVELS.map((v) => ({ v, label: `Energi ${v}`, text: v }))} value={energyLevel(entry?.energy ?? null)} onChange={(v) => onSave({ energy: v * 20 })} /></div>
      </div>
      <textarea className="mt-6" aria-label="Catatan hari ini" maxLength={MAX_NOTE} value={text} placeholder="Apa yang kamu syukuri hari ini? Satu kalimat pun cukup."
        onChange={(e) => { setText(e.target.value); pending.current = e.target.value; clearTimeout(timer.current); timer.current = setTimeout(flush, PAUSE); }} onBlur={flush} />
    </article>
  );
}
