"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cardsIn, enter } from "@/lib/motion";

/** Saat `order` berubah (tanggal, bulan, tab), isinya masuk dari kanan bila maju dan dari kiri bila mundur. */
export function Slide({ order, className, children }: { order: string | number; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), last = useRef(order);
  useLayoutEffect(() => {
    if (last.current === order) return;
    const dir = order > last.current ? 1 : -1;
    last.current = order;
    if (box.current) cardsIn(box.current).forEach((el, i) => enter(el, dir, i));
  }, [order]);
  return <div ref={box} className={className}>{children}</div>;
}
