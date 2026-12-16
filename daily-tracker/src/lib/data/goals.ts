import { createClient } from "@/lib/supabase/server";
import { localDateKey } from "@/domain/dates";
import type { GoalVM } from "@/components/goals/GoalsView";

export async function loadGoals(userId: string) {
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("tz").eq("id", userId).single();
  const year = Number(localDateKey(new Date(), p?.tz ?? "Asia/Jakarta").slice(0, 4));
  const [{ data: goals }, { data: areas }] = await Promise.all([
    supabase.from("goals").select("id,title,area_id,year,target,progress").eq("year", year).order("rank"),
    supabase.from("life_areas").select("id,name").order("position"),
  ]);
  const vms: GoalVM[] = (goals ?? []).map((g) => ({
    id: g.id, title: g.title, areaId: g.area_id, year: g.year, target: Number(g.target), progress: Number(g.progress),
  }));
  return { year, goals: vms, areas: areas ?? [] };
}
