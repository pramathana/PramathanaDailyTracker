"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser, createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProfileVM } from "@/components/settings/SettingsForm";

const THEMES = ["light", "dark", "auto"], PERFS = ["auto", "lite", "full"];

export async function updateProfile(p: ProfileVM) {
  const user = await requireUser();
  if (!THEMES.includes(p.theme) || !PERFS.includes(p.perfMode)) return;
  try { new Intl.DateTimeFormat("en", { timeZone: p.tz }); } catch { return; }
  const supabase = await createClient();
  await supabase.from("profiles").update({
    display_name: p.displayName.trim().slice(0, 80), tz: p.tz, theme: p.theme, perf_mode: p.perfMode,
  }).eq("id", user.id);
  revalidatePath("/", "layout");
}

export async function deleteAccount(): Promise<{ error: string } | void> {
  const user = await requireUser();
  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return { error: "Gagal menghapus akun. Data kamu masih aman; coba lagi nanti." };
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
