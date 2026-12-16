import { requireUser } from "@/lib/supabase/server";
import { loadInsights } from "@/lib/data/insights";
import { TrendChart } from "@/components/insights/TrendChart";
import { Heatmap } from "@/components/insights/Heatmap";
import { NeedsAttention } from "@/components/insights/NeedsAttention";

export default async function InsightsPage() {
  const user = await requireUser();
  const { week, month, cells, attention } = await loadInsights(user.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Insight</h1>
      <NeedsAttention items={attention} />
      <div className="grid gap-4 md:grid-cols-2">
        <TrendChart points={week} title="7 hari terakhir" />
        <TrendChart points={month} title="30 hari terakhir" />
      </div>
      <Heatmap cells={cells} />
    </div>
  );
}
