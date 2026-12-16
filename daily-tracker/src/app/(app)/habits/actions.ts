"use server";
import { revalidatePath } from "next/cache";
import { requireUser, createClient } from "@/lib/supabase/server";
import { localDateKey } from "@/domain/dates";
import type { NewHabit } from "@/components/habits/HabitsView";

function refresh() {
  revalidatePath("/habits");
  revalidatePath("/today");
  revalidatePath("/insights");
  revalidatePath("/balance");
}

export async function createHabit(h: NewHabit) {
  const user = await requireUser();
  const name = h.name.trim().slice(0, 120);
  if (!name) return;
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("tz").eq("id", user.id).single();
  await supabase.from("habits").insert({
    user_id: user.id, name,
    kind: h.kind, target: Math.max(1, Math.floor(h.target || 1)),
    cadence: h.cadence, per_week: Math.min(7, Math.max(1, Math.floor(h.perWeek || 3))),
    area_id: h.areaId, start_date: localDateKey(new Date(), p?.tz ?? "Asia/Jakarta"),
  });
  refresh();
}

export async function logHabit(habitId: string, date: string, value: number) {
  const user = await requireUser();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const supabase = await createClient();
  await supabase.from("habit_logs").upsert(
    { user_id: user.id, habit_id: habitId, date, value: Math.max(0, Math.floor(value)) },
    { onConflict: "habit_id,date" },
  );
  refresh();
}

export async function resetWithout(habitId: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("tz").eq("id", user.id).single();
  await supabase.from("habits").update({ start_date: localDateKey(new Date(), p?.tz ?? "Asia/Jakarta") }).eq("id", habitId);
  refresh();
}

export async function archiveHabit(id: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("habits").update({ archived: true }).eq("id", id);
  refresh();
}

export async function deleteHabit(id: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("habits").delete().eq("id", id);
  refresh();
}
