"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./items";

export function BottomPill() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" data-testid="bottom-pill" className="glass fixed inset-x-3 bottom-3 z-20 flex justify-around p-2 lg:hidden">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-label={n.label} aria-current={path === n.href ? "page" : undefined}
          className={`glass-pill grid h-11 w-11 place-items-center !p-0 ${path === n.href ? "is-active" : ""}`}>
          <span aria-hidden>{n.icon}</span>
        </Link>
      ))}
    </nav>
  );
}
