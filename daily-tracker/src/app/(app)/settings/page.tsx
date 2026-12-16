import { requireUser, createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { updateProfile, deleteAccount } from "./actions";

export default async function SettingsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("display_name,tz,theme,perf_mode").eq("id", user.id).single();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Pengaturan</h1>
      <SettingsForm
        profile={{ displayName: p?.display_name ?? "", tz: p?.tz ?? "Asia/Jakarta", theme: p?.theme ?? "auto", perfMode: p?.perf_mode ?? "auto" }}
        actions={{ update: updateProfile, deleteAccount }} />
    </div>
  );
}
