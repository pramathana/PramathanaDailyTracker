import { useLayoutEffect, useRef } from "react";
import { EASE, canMove, enter } from "@/lib/motion";

/** Baris yang berpindah tempat meluncur ke posisi barunya, baris baru muncul dari bawah. Tandai baris dengan data-flip={id}. */
export function useFlip<T extends HTMLElement>(ids: string) {
  const box = useRef<T>(null), last = useRef<Map<string, number> | null>(null);
  useLayoutEffect(() => {
    if (!box.current) return;
    const old = last.current, now = new Map<string, number>();
    for (const el of box.current.querySelectorAll<HTMLElement>("[data-flip]")) {
      const id = el.dataset.flip!, y = el.offsetTop, was = old?.get(id);
      now.set(id, y);
      if (!old || !canMove()) continue;
      if (was === undefined) enter(el, 0);
      else if (was !== y) el.animate([{ transform: `translateY(${was - y}px)` }, { transform: "none" }], { duration: 380, easing: EASE });
    }
    last.current = now;
  }, [ids]);
  return box;
}
