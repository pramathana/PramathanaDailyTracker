"use client";
import { useStore } from "@/lib/data/store";
import { selectToday } from "@/lib/data/selectors";
import { greeting } from "@/lib/greeting";
import { TodayView } from "@/components/today/TodayView";

export default function TodayPage() {
  const { data, today, actions } = useStore();
  const { tasks, extraItems } = selectToday(data, today);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: data.profile.tz }).format(new Date()));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">
        {greeting(hour)}, {data.profile.displayName || "kamu"}
      </h1>
      <TodayView
        tasks={tasks}
        extraItems={extraItems}
        actions={{
          add: async (i) => actions.addTask(i),
          toggle: async (id, done) => actions.toggleTask(id, done),
          remove: async (id) => actions.deleteTask(id),
        }}
      />
    </div>
  );
}
