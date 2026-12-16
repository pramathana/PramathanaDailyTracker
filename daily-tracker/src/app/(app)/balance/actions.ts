"use server";
import { revalidatePath } from "next/cache";
import { requireUser, createClient } from "@/lib/supabase/server";

const refresh = () => ["/balance", "/goals", "/habits"].forEach((p) => revalidatePath(p));

export async function createArea(a: { name: string; color: string }) {
  const user = await requireUser();
  const name = a.name.trim().slice(0, 40);
  if (!name) return;
  const supabase = await createClient();
  const { count } = await supabase.from("life_areas").select("id", { count: "exact", head: true });
  await supabase.from("life_areas").insert({ user_id: user.id, name, color: a.color, position: count ?? 0 });
  refresh();
}

export async function renameArea(id: string, name: string) {
  await requireUser();
  const n = name.trim().slice(0, 40);
  if (!n) return;
  const supabase = await createClient();
  await supabase.from("life_areas").update({ name: n }).eq("id", id);
  refresh();
}

export async function deleteArea(id: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("life_areas").delete().eq("id", id);
  refresh();
}
