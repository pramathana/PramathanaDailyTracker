"use client";
import { useStore } from "@/lib/data/store";
import { selectBalance } from "@/lib/data/selectors";
import { LifeWheel } from "@/components/balance/LifeWheel";
import { AreaEditor } from "@/components/balance/AreaEditor";

export default function BalancePage() {
  const { data, today, actions } = useStore();
  const { areas, scores } = selectBalance(data, today);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Keseimbangan hidup</h1>
      <LifeWheel areas={areas} scores={scores} />
      <AreaEditor
        areas={areas}
        actions={{
          create: async (a) => actions.createArea(a),
          rename: async (id, n) => actions.renameArea(id, n),
          remove: async (id) => actions.deleteArea(id),
        }}
      />
    </div>
  );
}
