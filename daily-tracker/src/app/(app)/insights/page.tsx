"use client";
import { useMemo } from "react";
import { useStore } from "@/lib/data/store";
import { selectInsights, selectMonth, selectWeekSummary } from "@/lib/data/selectors";
import { ActiveDays } from "@/components/insights/ActiveDays";
import { EnergyLinkCard } from "@/components/insights/EnergyLinkCard";
import { Heatmap } from "@/components/insights/Heatmap";
import { NeedsAttention } from "@/components/insights/NeedsAttention";
import { RatesCard } from "@/components/insights/RatesCard";
import { TrendChart } from "@/components/insights/TrendChart";
import { WeekSummary } from "@/components/insights/WeekSummary";

export default function InsightsPage() {
  const { data, today } = useStore();
  const { week, month, cells, attention, rates, energy } = useMemo(() => selectInsights(data, today), [data, today]);
  const summary = useMemo(() => selectWeekSummary(data, today), [data, today]);
  const days = useMemo(() => selectMonth(data, today.slice(0, 7), today).cells, [data, today]);
  return (
    <div className="space-y-4">
      <h1 className="page-title">Insight</h1>
      <WeekSummary s={summary} />
      <div className="grid grid-cols-1 items-start gap-4 *:min-w-0 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <TrendChart points={month} title="30 hari terakhir" />
          <TrendChart points={week} title="7 hari terakhir" />
          <RatesCard rates={rates} />
        </div>
        <div className="space-y-4">
          <ActiveDays cells={days} today={today} />
          <NeedsAttention items={attention} />
          <EnergyLinkCard link={energy} />
        </div>
      </div>
      <Heatmap cells={cells} title="Konsistensi 26 pekan" />
    </div>
  );
}
