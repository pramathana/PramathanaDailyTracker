import { useLayoutEffect, useRef } from "react";
import { EASE, canMove } from "@/lib/motion";

type Box = { x: number; y: number; w: number; h: number };

/** Penanda pilihan (.hl) meluncur dari pilihan lama ke yang baru. Pasang ref pada pembungkus pilihannya. */
export function useGlide<T extends HTMLElement>(selected: unknown) {
  const box = useRef<T>(null), last = useRef<Box | null>(null);
  useLayoutEffect(() => {
    const root = box.current, hl = root?.querySelector<HTMLElement>(".hl");
    if (!root || !hl) { last.current = null; return; }
    const r = root.getBoundingClientRect(), b = hl.getBoundingClientRect(), old = last.current;
    const now = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height };
    last.current = now;
    if (!old || !old.w || !now.w || !canMove()) return;
    if (old.x === now.x && old.y === now.y) return;
    hl.animate([
      { transform: `translate(${old.x - now.x}px, ${old.y - now.y}px)`, width: `${old.w}px`, height: `${old.h}px` },
      { transform: "none", width: `${now.w}px`, height: `${now.h}px` },
    ], { duration: 380, easing: EASE });
  }, [selected]);
  return box;
}
