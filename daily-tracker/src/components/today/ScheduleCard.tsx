"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { Collapse } from "@/components/motion/Collapse";
import { AddButton, CardHead } from "@/components/ui/Card";
import { weekday } from "@/domain/dates";
import type { Slot } from "@/domain/dashboard";
import type { Area, Task } from "@/lib/data/model";
import { TaskForm, type TaskInput } from "./TaskForm";
import { TaskList, type TaskActions } from "./TaskList";

type Props = { date: string; today: string; slot: Slot; tasks: Task[]; areas: Area[]; actions: TaskActions & { add: (t: TaskInput) => void } };

export function ScheduleCard({ date, today, slot, tasks, areas, actions }: Props) {
  const [opened, setOpened] = useState<boolean | null>(null); // null = ikut keadaan: hari kosong langsung menampilkan formulir
  const open = opened ?? tasks.length === 0;
  return (
    <GlassCard as="section" className="p-5">
      <CardHead title={`Jadwal ${weekday(date)}`} count={tasks.length ? `${tasks.filter((t) => t.done).length}/${tasks.length}` : undefined}>
        <AddButton label="Tulis tugas baru" open={open} onClick={() => setOpened(!open)} />
      </CardHead>
      <Collapse open={open}>
        <div className="pb-3">
          <TaskForm areas={areas} autoFocus={opened === true} initial={{ time: null, slot, areaId: null, date }} onSubmit={(t) => { actions.add(t); setOpened(true); }} />
        </div>
      </Collapse>
      {tasks.length === 0
        ? <p className="muted">{date > today ? "Belum ada rencana. Tulis satu supaya harinya sudah punya arah." : date === today ? "Belum ada tugas. Tulis yang paling penting dulu." : "Tidak ada tugas yang tercatat di hari ini."}</p>
        : <TaskList tasks={tasks} areas={areas} today={today} actions={actions} />}
    </GlassCard>
  );
}
