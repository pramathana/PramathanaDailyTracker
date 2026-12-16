import { createClient } from "@/lib/supabase/server";
import { localDateKey, addDays } from "@/domain/dates";
import type { HabitVM } from "@/components/habits/HabitsView";

export async function loadHabits(userId: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("tz").eq("id", userId).single();
  const today = localDateKey(new Date(), profile?.tz ?? "Asia/Jakarta");
  const since = addDays(today, -400);
  const [{ data: habits }, { data: logs }, { data: areas }] = await Promise.all([
    supabase.from("habits").select("id,name,kind,target,cadence,per_week,start_date").eq("archived", false).order("created_at"),
    supabase.from("habit_logs").select("habit_id,date,value").gte("date", since),
    supabase.from("life_areas").select("id,name").order("position"),
  ]);
  const byHabit = new Map<string, { date: string; value: number }[]>();
  (logs ?? []).forEach((l) => {
    const arr = byHabit.get(l.habit_id) ?? [];
    arr.push({ date: l.date, value: l.value });
    byHabit.set(l.habit_id, arr);
  });
  const vms: HabitVM[] = (habits ?? []).map((h) => ({
    id: h.id, name: h.name, kind: h.kind, target: h.target, cadence: h.cadence,
    perWeek: h.per_week, startDate: h.start_date, logs: byHabit.get(h.id) ?? [],
  }));
  return { today, habits: vms, areas: areas ?? [] };
}
