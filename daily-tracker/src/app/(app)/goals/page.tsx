"use client";
import { useStore } from "@/lib/data/store";
import { selectGoals } from "@/lib/data/selectors";
import { GoalsView } from "@/components/goals/GoalsView";

export default function GoalsPage() {
  const { data, today, actions } = useStore();
  const year = Number(today.slice(0, 4));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Top 10 untuk {year}</h1>
      <GoalsView
        goals={selectGoals(data, year)}
        year={year}
        areas={data.areas}
        actions={{
          create: async (g) => actions.createGoal(g),
          progress: async (id, p) => actions.updateGoalProgress(id, p),
          reorder: async (ids) => actions.reorderGoals(ids),
          remove: async (id) => actions.deleteGoal(id),
        }}
      />
    </div>
  );
}
