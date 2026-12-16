import { requireUser } from "@/lib/supabase/server";
import { Sidebar } from "@/components/nav/Sidebar";
import { BottomPill } from "@/components/nav/BottomPill";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <div className="mx-auto flex w-full max-w-6xl gap-4 p-3 pb-24 lg:p-4">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
      <BottomPill />
    </div>
  );
}
