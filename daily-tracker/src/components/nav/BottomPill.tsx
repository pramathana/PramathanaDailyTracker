"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/glass/Icon";
import { leave } from "@/lib/motion";
import { useGlide } from "@/components/motion/useGlide";
import { useDismiss } from "@/components/ui/useDismiss";
import { NAV, SETTINGS, isCurrent } from "./items";

const MAIN = NAV.slice(0, 4), REST = [...NAV.slice(4), SETTINGS];

/** Menu bawah di HP: empat halaman harian berlabel, sisanya di "Lainnya". */
export function BottomPill() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLUListElement>(null);
  const close = () => leave(sheet.current, () => setOpen(false));
  const box = useDismiss<HTMLElement>(open, close);
  const inRest = REST.some((n) => isCurrent(path, n.href));
  const tabs = useGlide<HTMLDivElement>(inRest ? "rest" : path);
  return (
    <nav ref={box} aria-label="Navigasi utama" data-testid="bottom-pill" className="fixed inset-x-3 bottom-3 z-20 lg:hidden">
      {open && (
        <ul ref={sheet} id="menu-lainnya" className="pop-up glass solid absolute bottom-full right-0 mb-2 w-60 !rounded-3xl p-2">
          {REST.map((n) => (
            <li key={n.href}>
              <Link href={n.href} onClick={() => setOpen(false)} aria-current={isCurrent(path, n.href) ? "page" : undefined} className="nav-link">
                <Icon name={n.icon} />{n.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="glass solid flex !rounded-[30px] p-1.5" ref={tabs}>
        {MAIN.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={isCurrent(path, n.href) ? "page" : undefined} className="tab-link">
            {isCurrent(path, n.href) && <span className="hl" aria-hidden />}<Icon name={n.icon} />{n.label}
          </Link>
        ))}
        <button type="button" className="tab-link" aria-expanded={open} aria-controls="menu-lainnya" data-current={inRest || undefined} onClick={() => (open ? close() : setOpen(true))}>
          {inRest && <span className="hl" aria-hidden />}<Icon name="more" />Lainnya
        </button>
      </div>
    </nav>
  );
}
