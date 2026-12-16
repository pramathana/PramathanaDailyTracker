"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./items";

export function Sidebar() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" data-testid="sidebar" className="glass sticky top-4 hidden h-[calc(100dvh-2rem)] w-20 flex-col items-center gap-2 p-3 lg:flex">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-label={n.label} title={n.label} aria-current={path === n.href ? "page" : undefined}
          className={`glass-pill grid h-12 w-12 place-items-center !p-0 text-lg ${path === n.href ? "is-active" : ""}`}>
          <span aria-hidden>{n.icon}</span>
        </Link>
      ))}
    </nav>
  );
}
