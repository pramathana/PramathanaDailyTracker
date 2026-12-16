"use client";
import { useStore } from "@/lib/data/store";
import { selectHabits } from "@/lib/data/selectors";
import { HabitsView } from "@/components/habits/HabitsView";

export default function HabitsPage() {
  const { data, today, actions } = useStore();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Kebiasaan</h1>
      <HabitsView
        habits={selectHabits(data)}
        today={today}
        areas={data.areas}
        actions={{
          create: async (h) => actions.createHabit(h),
          log: async (id, date, v) => actions.logHabit(id, date, v),
          reset: async (id) => actions.resetWithout(id),
          remove: async (id) => actions.deleteHabit(id),
        }}
      />
    </div>
  );
}
