import { requireUser } from "@/lib/supabase/server";
import { loadGoals } from "@/lib/data/goals";
import { GoalsView } from "@/components/goals/GoalsView";
import { createGoal, updateGoalProgress, reorderGoals, deleteGoal } from "./actions";

export default async function GoalsPage() {
  const user = await requireUser();
  const { year, goals, areas } = await loadGoals(user.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Top 10 untuk {year}</h1>
      <GoalsView goals={goals} year={year} areas={areas}
        actions={{ create: createGoal, progress: updateGoalProgress, reorder: reorderGoals, remove: deleteGoal }} />
    </div>
  );
}
