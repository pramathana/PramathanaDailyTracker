"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/data/store";
import { selectMonth } from "@/lib/data/selectors";
import { addDays, longDate, monthYear } from "@/domain/dates";
import { GlassCard } from "@/components/glass/GlassCard";
import { Collapse } from "@/components/motion/Collapse";
import { Slide } from "@/components/motion/Slide";
import { AddButton, CardHead, Tile } from "@/components/ui/Card";
import { DateNav } from "@/components/ui/DateNav";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { TaskForm } from "@/components/today/TaskForm";
import { TaskList } from "@/components/today/TaskList";

export default function CalendarPage() {
  const { data, today, actions } = useStore();
  const [date, setDate] = useState(today);
  const [adding, setAdding] = useState(false);
  const month = date.slice(0, 7);
  const { cells, summary } = useMemo(() => selectMonth(data, month, today), [data, month, today]);
  const areas = useMemo(() => [...data.areas].sort((a, b) => a.position - b.position), [data.areas]);
  const day = cells.find((c) => c.date === date)!;
  const note = data.checkins.find((c) => c.date === date)?.note;
  // pindah bulan memilih tanggal 1, kecuali bulan ini yang kembali ke hari ini
  const goMonth = (first: string) => setDate(first.slice(0, 7) === today.slice(0, 7) ? today : `${first.slice(0, 7)}-01`);

  return (
    <div className="space-y-4">
      <DateNav large label={monthYear(date)} prev="Bulan sebelumnya" next="Bulan berikutnya"
        onPrev={() => goMonth(addDays(`${month}-01`, -1))} onNext={() => goMonth(addDays(`${month}-01`, 31))}
        back={month === today.slice(0, 7) ? undefined : { label: "Bulan ini", onClick: () => setDate(today) }} />
      <Slide order={month}><MonthGrid cells={cells} areas={areas} date={date} today={today} onPick={(d) => { setDate(d); setAdding(false); }} /></Slide>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <GlassCard as="section" className="min-w-0 p-5">
          <CardHead title={<span key={date} className="rise inline-block">{longDate(date)}</span>} count={day.tasks.length ? `${day.tasks.filter((t) => t.done).length}/${day.tasks.length}` : undefined}>
            <Link href={`/today?tanggal=${date}`} className="btn-plain">Buka hari</Link>
            <AddButton label="Tulis tugas baru" open={adding} onClick={() => setAdding(!adding)} />
          </CardHead>
          <Collapse open={adding}><div className="pb-3"><TaskForm key={date} autoFocus areas={areas} initial={{ time: null, slot: "morning", areaId: null, date }} onSubmit={actions.addTask} /></div></Collapse>
          {day.tasks.length === 0 ? <p className="muted">Tidak ada tugas di tanggal ini.</p>
            : <TaskList tasks={day.tasks} areas={areas} today={today} actions={{ toggle: actions.toggleTask, update: actions.updateTask, remove: actions.deleteTask }} />}
          {note && <p className="inset mt-3 wrap-anywhere p-4"><span className="muted block text-sm">Yang disyukuri</span>{note}</p>}
        </GlassCard>
        <GlassCard as="section" className="p-5">
          <CardHead title="Sorotan bulan ini" />
          <dl className="grid grid-cols-2 gap-2.5">
            <Tile label="Rata-rata skor" value={summary.average === null ? "–" : `${summary.average}%`} />
            <Tile label="Hari penuh" value={summary.fullDays} />
            <Tile label="Tugas selesai" value={summary.tasksDone} />
            <Tile label="Catatan syukur" value={summary.notes} />
          </dl>
        </GlassCard>
      </div>
    </div>
  );
}
