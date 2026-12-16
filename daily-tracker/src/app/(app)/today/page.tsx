import { requireUser } from "@/lib/supabase/server";
import { loadToday } from "@/lib/data/today";
import { greeting } from "@/lib/greeting";
import { TodayView } from "@/components/today/TodayView";
import { logout } from "@/app/auth/actions";
import { addTask, toggleTask, deleteTask } from "./actions";

export default async function TodayPage() {
  const user = await requireUser();
  const { name, tz, tasks, extraItems } = await loadToday(user.id);
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(new Date()),
  );
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">
          {greeting(hour)}, {name || "kamu"}
        </h1>
        <form action={logout}>
          <button className="glass-pill">Keluar</button>
        </form>
      </header>
      <TodayView tasks={tasks} extraItems={extraItems} actions={{ add: addTask, toggle: toggleTask, remove: deleteTask }} />
    </div>
  );
}
