import { requireUser } from "@/lib/supabase/server";
import { loadBalance } from "@/lib/data/balance";
import { LifeWheel } from "@/components/balance/LifeWheel";
import { AreaEditor } from "@/components/balance/AreaEditor";
import { createArea, renameArea, deleteArea } from "./actions";

export default async function BalancePage() {
  const user = await requireUser();
  const { areas, scores } = await loadBalance(user.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Keseimbangan hidup</h1>
      <LifeWheel areas={areas} scores={scores} />
      <AreaEditor areas={areas} actions={{ create: createArea, rename: renameArea, remove: deleteArea }} />
    </div>
  );
}
