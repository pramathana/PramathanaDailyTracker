"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { unfold } from "@/lib/motion";

/** Membuka dan menutup isi dengan tinggi yang mengalir. Isi baru dilepas setelah selesai menutup. */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const box = useRef<HTMLDivElement>(null), was = useRef(open);
  useLayoutEffect(() => {
    if (was.current === open || !box.current) return;
    was.current = open;
    box.current.getAnimations?.().forEach((a) => { a.oncancel = null; a.onfinish = null; a.cancel(); });
    unfold(box.current, open, open ? undefined : () => setShown(false));
  }, [open, shown]);
  return shown ? <div ref={box} inert={!open}>{children}</div> : null;
}
