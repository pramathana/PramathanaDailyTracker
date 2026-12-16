"use server";
import { revalidatePath } from "next/cache";
import { requireUser, createClient } from "@/lib/supabase/server";
import { clampProgress, MAX_GOALS_PER_YEAR } from "@/domain/goals";
import type { NewGoal } from "@/components/goals/GoalsView";

const refresh = () => { revalidatePath("/goals"); revalidatePath("/balance"); revalidatePath("/insights"); };

export async function createGoal(g: NewGoal) {
  const user = await requireUser();
  const title = g.title.trim().slice(0, 160);
  if (!title) return;
  const supabase = await createClient();
  const { count } = await supabase.from("goals").select("id", { count: "exact", head: true }).eq("year", g.year);
  if ((count ?? 0) >= MAX_GOALS_PER_YEAR) return;
  await supabase.from("goals").insert({
    user_id: user.id, title, area_id: g.areaId, year: g.year, target: Math.max(1, g.target || 100), rank: count ?? 0,
  });
  refresh();
}

export async function updateGoalProgress(id: string, progress: number) {
  await requireUser();
  const supabase = await createClient();
  const { data } = await supabase.from("goals").select("target").eq("id", id).single();
  if (!data) return;
  await supabase.from("goals").update({ progress: clampProgress(progress, Number(data.target)) }).eq("id", id);
  refresh();
}

export async function reorderGoals(ids: string[]) {
  await requireUser();
  const supabase = await createClient();
  await Promise.all(ids.map((id, rank) => supabase.from("goals").update({ rank }).eq("id", id)));
  refresh();
}

export async function deleteGoal(id: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("goals").delete().eq("id", id);
  refresh();
}
