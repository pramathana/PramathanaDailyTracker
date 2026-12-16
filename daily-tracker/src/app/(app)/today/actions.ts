"use server";
import { revalidatePath } from "next/cache";
import { requireUser, createClient } from "@/lib/supabase/server";
import { localDateKey } from "@/domain/dates";
import type { Slot } from "@/components/today/TodayView";

const SLOTS = ["morning", "afternoon", "evening"];

export async function addTask(input: { title: string; slot: Slot; weight?: number }) {
  const user = await requireUser();
  const title = input.title.trim().slice(0, 200);
  if (!title || !SLOTS.includes(input.slot)) return;
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("tz").eq("id", user.id).single();
  const date = localDateKey(new Date(), p?.tz ?? "Asia/Jakarta");
  await supabase.from("tasks").insert({
    user_id: user.id, title, slot: input.slot, date, weight: Math.max(0, input.weight ?? 1),
  });
  revalidatePath("/today");
}

export async function toggleTask(id: string, done: boolean) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("tasks").update({ done }).eq("id", id);
  revalidatePath("/today");
}

export async function deleteTask(id: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("tasks").delete().eq("id", id);
  revalidatePath("/today");
}
