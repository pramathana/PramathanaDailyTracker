"use client";
import { StoreProvider, useStore } from "@/lib/data/store";
import { Sidebar } from "@/components/nav/Sidebar";
import { BottomPill } from "@/components/nav/BottomPill";

function Shell({ children }: { children: React.ReactNode }) {
  const { ready } = useStore();
  return (
    <div className="mx-auto flex w-full max-w-6xl gap-4 p-3 pb-24 lg:p-4">
      <Sidebar />
      <main className="min-w-0 flex-1" aria-busy={!ready}>
        {ready ? children : <div className="glass h-40 animate-pulse" aria-label="Memuat" />}
      </main>
      <BottomPill />
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Shell>{children}</Shell>
    </StoreProvider>
  );
}
