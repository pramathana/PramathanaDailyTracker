import { createClient } from "@/lib/supabase/server";
import { localDateKey, addDays } from "@/domain/dates";
import { areaScores } from "@/domain/lifeBalance";
import { doneDates, rate7d } from "@/domain/habits";
import type { Area } from "@/components/balance/LifeWheel";

export async function loadBalance(userId: string) {
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("tz").eq("id", userId).single();
  const today = localDateKey(new Date(), p?.tz ?? "Asia/Jakarta");
  const year = Number(today.slice(0, 4));
  const since = addDays(today, -7);
  const [{ data: areas }, { data: goals }, { data: habits }, { data: logs }] = await Promise.all([
    supabase.from("life_areas").select("id,name,color,position").order("position"),
    supabase.from("goals").select("area_id,target,progress").eq("year", year),
    supabase.from("habits").select("id,area_id,target,kind").eq("archived", false),
    supabase.from("habit_logs").select("habit_id,date,value").gte("date", since),
  ]);
  const logsBy = new Map<string, { date: string; value: number }[]>();
  (logs ?? []).forEach((l) => logsBy.set(l.habit_id, [...(logsBy.get(l.habit_id) ?? []), { date: l.date, value: l.value }]));
  const scores = areaScores(
    (goals ?? []).filter((g) => g.area_id).map((g) => ({ areaId: g.area_id!, progress: (Number(g.progress) / Number(g.target)) * 100 })),
    (habits ?? []).filter((h) => h.area_id && h.kind !== "without")
      .map((h) => ({ areaId: h.area_id!, rate7d: rate7d(doneDates(logsBy.get(h.id) ?? [], h.target), today) })),
  );
  return { areas: (areas ?? []) as Area[], scores };
}
