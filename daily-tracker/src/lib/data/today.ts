import { createClient } from "@/lib/supabase/server";
import { localDateKey } from "@/domain/dates";
import type { Task } from "@/components/today/TodayView";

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
  return { name: profile?.display_name ?? "", tz, today, tasks: (data ?? []) as Task[] };
}
