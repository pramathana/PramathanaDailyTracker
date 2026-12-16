"use client";
import { useStore } from "@/lib/data/store";
import { selectInsights } from "@/lib/data/selectors";
import { TrendChart } from "@/components/insights/TrendChart";
import { Heatmap } from "@/components/insights/Heatmap";
import { NeedsAttention } from "@/components/insights/NeedsAttention";

export default function InsightsPage() {
  const { data, today } = useStore();
  const { week, month, cells, attention } = selectInsights(data, today);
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
