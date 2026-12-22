"use client";
import { useStore } from "@/lib/data/store";
import { selectGoals } from "@/lib/data/selectors";
import { GoalsView } from "@/components/goals/GoalsView";

export default function GoalsPage() {
  const { data, today, actions } = useStore();
  const year = Number(today.slice(0, 4));
  return (
    <div className="space-y-4">
      <h1 className="page-title">Tujuan</h1>
      <GoalsView
        goals={selectGoals(data, year)}
        year={year}
        areas={data.areas}
        actions={{
          create: actions.createGoal, update: actions.updateGoal, progress: actions.updateGoalProgress,
          reorder: actions.reorderGoals, remove: actions.deleteGoal,
        }}
      />
    </div>
  );
}
