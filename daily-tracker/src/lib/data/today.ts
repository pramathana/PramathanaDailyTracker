import { createClient } from "@/lib/supabase/server";
import { localDateKey } from "@/domain/dates";
import type { Task } from "@/components/today/TodayView";
import type { ScoreItem } from "@/domain/score";

export async function loadToday(userId: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("display_name,tz").eq("id", userId).single();
  const tz = profile?.tz ?? "Asia/Jakarta";
  const today = localDateKey(new Date(), tz);
  const { data } = await supabase
    .from("tasks")
    .select("id,title,slot,done,weight")
    .eq("date", today)
    .order("created_at");
  // Habit harian (centang/hitungan) yang sudah berjalan ikut dihitung dalam skor hari ini.
  const [{ data: habits }, { data: logs }] = await Promise.all([
    supabase.from("habits").select("id,kind,target,cadence,start_date").eq("archived", false),
    supabase.from("habit_logs").select("habit_id,value").eq("date", today),
  ]);
  const logOf = new Map((logs ?? []).map((l) => [l.habit_id, l.value]));
  const extraItems: ScoreItem[] = (habits ?? [])
    .filter((h) => h.kind !== "without" && h.cadence === "daily" && h.start_date <= today)
    .map((h) => ({ done: (logOf.get(h.id) ?? 0) >= h.target, weight: 1 }));
  return { name: profile?.display_name ?? "", tz, today, tasks: (data ?? []) as Task[], extraItems };
}
