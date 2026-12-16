import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const TABLES = ["profiles", "life_areas", "tasks", "habits", "habit_logs", "goals", "daily_scores"] as const;

export async function GET() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), userId: data.user.id };
  for (const t of TABLES) out[t] = (await supabase.from(t).select("*")).data ?? [];
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="daily-tracker-export.json"',
    },
  });
}
