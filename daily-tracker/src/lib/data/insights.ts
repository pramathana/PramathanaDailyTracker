import { createClient } from "@/lib/supabase/server";
import { localDateKey, addDays } from "@/domain/dates";
import { buildDailyScores, trend, heatmapCells, atRiskHabits } from "@/domain/insights";
import { doneDates } from "@/domain/habits";
import { currentStreak } from "@/domain/streak";

export async function loadInsights(userId: string) {
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("tz").eq("id", userId).single();
  const today = localDateKey(new Date(), p?.tz ?? "Asia/Jakarta");
  const since = addDays(today, -26 * 7); // 26 minggu untuk heatmap
  const [{ data: tasks }, { data: habits }, { data: logs }] = await Promise.all([
    supabase.from("tasks").select("date,done,weight").gte("date", since),
    supabase.from("habits").select("id,name,kind,cadence,per_week,target,start_date").eq("archived", false),
    supabase.from("habit_logs").select("habit_id,date,value").gte("date", since),
  ]);
  const dates = Array.from({ length: 26 * 7 }, (_, i) => addDays(since, i + 1));
  const hs = (habits ?? []).map((h) => ({ id: h.id, kind: h.kind, cadence: h.cadence, target: h.target, startDate: h.start_date }));
  const scores = buildDailyScores(dates, tasks ?? [], hs, logs ?? []);
  const active = scores.filter((s) => s.score > 0 || (tasks ?? []).some((t) => t.date === s.date));
  const tracked = (habits ?? []).filter((h) => h.kind !== "without").map((h) => {
    const cadence = h.cadence === "weekly" ? ({ type: "weekly", perWeek: h.per_week } as const) : ({ type: "daily" } as const);
    const done = doneDates((logs ?? []).filter((l) => l.habit_id === h.id), h.target);
    return { id: h.id, name: h.name, doneDates: done, cadence };
  });
  const riskIds = new Set(atRiskHabits(tracked, today));
  const attention = tracked.filter((h) => riskIds.has(h.id)).map((h) => ({ id: h.id, name: h.name, streak: currentStreak(h.doneDates, today, h.cadence) }));
  return {
    week: trend(scores, 7, today),
    month: trend(scores, 30, today),
    cells: heatmapCells(active.length ? scores : [], 26, today),
    attention,
  };
}
