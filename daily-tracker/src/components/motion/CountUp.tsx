"use client";
import { useLayoutEffect, useRef } from "react";
import { canMove } from "@/lib/motion";

const MS = 700;

/** Angka yang berjalan ke nilai barunya. React tetap merender nilai akhir, jadi pembaca layar dan tes selalu melihat angka yang benar. */
export function CountUp({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const el = useRef<HTMLSpanElement>(null), last = useRef(0);
  useLayoutEffect(() => {
    const from = last.current, text = el.current?.firstChild;
    last.current = value;
    if (!text || from === value || !canMove()) return;
    let id = 0;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / MS));
      text.nodeValue = `${Math.round(from + (value - from) * (1 - (1 - p) ** 3))}${suffix}`;
      if (p < 1) id = requestAnimationFrame(step);
    };
    step(start);
    return () => { cancelAnimationFrame(id); text.nodeValue = `${value}${suffix}`; };
  }, [value, suffix]);
  return <span ref={el}>{`${value}${suffix}`}</span>;
}
