import { requireUser } from "@/lib/supabase/server";
import { loadHabits } from "@/lib/data/habits";
import { HabitsView } from "@/components/habits/HabitsView";
import { createHabit, logHabit, resetWithout, deleteHabit } from "./actions";

export default async function HabitsPage() {
  const user = await requireUser();
  const { habits, today, areas } = await loadHabits(user.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Kebiasaan</h1>
      <HabitsView habits={habits} today={today} areas={areas}
        actions={{ create: createHabit, log: logHabit, reset: resetWithout, remove: deleteHabit }} />
    </div>
  );
}
