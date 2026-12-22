"use client";
import { StoreProvider, useStore } from "@/lib/data/store";
import { TopNav } from "@/components/nav/TopNav";
import { BottomPill } from "@/components/nav/BottomPill";
import { Notices } from "@/components/glass/Notices";
import { PageMotion } from "@/components/motion/PageMotion";
import { SeaBackdrop } from "@/components/glass/SeaBackdrop";

function Shell({ children }: { children: React.ReactNode }) {
  const { ready } = useStore();
  return (
    <div className="mx-auto w-full max-w-[77rem] p-3 pb-28 sm:p-5 sm:pb-28 lg:pb-10">
      <SeaBackdrop />
      <TopNav />
      <main className="min-w-0" aria-busy={!ready}>
        {ready ? <PageMotion>{children}</PageMotion> : <div className="glass h-64 animate-pulse" aria-label="Memuat" />}
      </main>
      <Notices />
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
