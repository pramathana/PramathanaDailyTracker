"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { NAV, SETTINGS } from "@/components/nav/items";
import { canMove, cardsIn, enter } from "@/lib/motion";

const ORDER = [...NAV, SETTINGS].map((n) => n.href);

/** Isi halaman datang dari arah menunya: tab di kanan masuk dari kanan. Kartu di bawah layar menunggu sampai digulir. */
export function PageMotion({ children }: { children: ReactNode }) {
  const at = ORDER.indexOf(usePathname().replace(/\/$/, ""));
  const box = useRef<HTMLDivElement>(null), last = useRef<number | null>(null);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = at;
    if (!box.current || !canMove()) return;
    const dir = from === null || from === at ? 0 : at > from ? 1 : -1;
    const below: HTMLElement[] = [];
    cardsIn(box.current).forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight) enter(el, dir, i);
      else { el.dataset.wait = ""; below.push(el); }
    });
    const show = (el: HTMLElement) => { if (el.dataset.wait === undefined) return; delete el.dataset.wait; enter(el, 0); };
    const io = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { io.unobserve(s.target); show(s.target as HTMLElement); } }));
    below.forEach((el) => io.observe(el));
    const all = () => below.forEach(show);
    window.addEventListener("beforeprint", all);
    return () => { io.disconnect(); window.removeEventListener("beforeprint", all); below.forEach((el) => delete el.dataset.wait); };
  }, [at]);
  return <div ref={box}>{children}</div>;
}
