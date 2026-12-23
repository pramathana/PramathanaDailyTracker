"use client";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/data/store";
import { resolveTheme, setTheme } from "@/lib/theme";
import { spreadFrom } from "@/lib/motion";
import { useGlide } from "@/components/motion/useGlide";
import { Icon } from "@/components/glass/Icon";
import { StoneMark } from "@/components/ui/Stones";
import { NAV, SETTINGS, isCurrent } from "./items";

const SYNC = { off: "", idle: "Menunggu sinkron", syncing: "Menyinkronkan", ok: "Tersinkron", error: "Gagal sinkron" } as const;

/** Logo, semua halaman dalam satu pil, lalu tema dan status di kanan. Di HP menunya pindah ke bawah (BottomPill). */
export function TopNav() {
  const path = usePathname();
  const nav = useGlide<HTMLElement>(path);
  const { ready, data, actions, sync } = useStore();
  const dark = ready && resolveTheme(data.profile.theme) === "dark";
  const state = sync.status.needsLogin ? "Perlu masuk lagi" : SYNC[sync.status.state];
  const inSettings = isCurrent(path, SETTINGS.href);
  return (
    <header className="mb-5 flex items-center gap-3">
      <Link href="/today" aria-label="Daily Tracker, buka hari ini" className="glass grid h-12 w-12 shrink-0 place-items-center !rounded-full"><StoneMark /></Link>
      <nav ref={nav} aria-label="Navigasi utama" data-testid="top-nav" className="glass pillbar !hidden !rounded-full lg:!inline-flex">
        {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={isCurrent(path, n.href) ? "page" : undefined} className="pill">{isCurrent(path, n.href) && <span className="hl" aria-hidden />}{n.label}</Link>)}
      </nav>
      <p className="text-lg font-semibold tracking-tight lg:hidden">Daily Tracker</p>
      <div className="ml-auto flex items-center gap-2">
        {state && <Link href="/settings" className="muted hidden text-sm sm:block">{state}</Link>}
        {ready && (
          <button className="btn-plain gap-1.5" onClick={(e) => spreadFrom(e.currentTarget, () => {
              const theme = dark ? "light" : "dark";
              flushSync(() => actions.updateProfile({ ...data.profile, theme }));
              setTheme(theme); // foto "sesudah" diambil saat ini juga, sebelum efek React sempat jalan
            })}
            aria-label={`Tema ${dark ? "gelap" : "terang"}, ganti ke ${dark ? "terang" : "gelap"}`}>
            <span key={String(dark)} className="spin-in"><Icon name={dark ? "moon" : "sun"} size={17} /></span>{dark ? "Gelap" : "Terang"}
          </button>
        )}
        <Link href={SETTINGS.href} aria-label={SETTINGS.label} title={SETTINGS.label} aria-current={inSettings ? "page" : undefined}
          className={`round-btn ${inSettings ? "primary" : ""}`}><Icon name="gear" size={19} /></Link>
      </div>
    </header>
  );
}
