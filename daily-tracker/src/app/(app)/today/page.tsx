import { requireUser } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { greeting } from "@/lib/greeting";
import { GlassCard } from "@/components/glass/GlassCard";
import { logout } from "@/app/auth/actions";

export default async function TodayPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("display_name,tz").eq("id", user.id).single();
  const tz = profile?.tz ?? "Asia/Jakarta";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(new Date()));
  return (
    <GlassCard className="p-6">
      <h1 className="text-2xl font-semibold">
        {greeting(hour)}, {profile?.display_name || "kamu"}
      </h1>
      <form action={logout} className="mt-4">
        <button className="glass-pill">Keluar</button>
      </form>
    </GlassCard>
  );
}
