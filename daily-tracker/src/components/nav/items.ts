import type { IconName } from "@/components/glass/Icon";

export type NavItem = { href: string; label: string; icon: IconName };
export const NAV: NavItem[] = [
  { href: "/today", label: "Hari ini", icon: "sun" },
  { href: "/calendar", label: "Kalender", icon: "calendar" },
  { href: "/habits", label: "Kebiasaan", icon: "repeat" },
  { href: "/journal", label: "Jurnal", icon: "note" },
  { href: "/goals", label: "Tujuan", icon: "target" },
  { href: "/balance", label: "Keseimbangan", icon: "wheel" },
  { href: "/insights", label: "Insight", icon: "chart" },
];
export const SETTINGS: NavItem = { href: "/settings", label: "Pengaturan", icon: "gear" };

/** usePathname bisa berakhiran "/" pada situs statis (trailingSlash). */
export const isCurrent = (path: string, href: string) => path.replace(/\/$/, "") === href;
