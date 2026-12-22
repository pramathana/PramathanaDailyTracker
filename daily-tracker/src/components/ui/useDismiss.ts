import { useEffect, useRef } from "react";

/** Tutup panel saat menekan di luar elemen atau Escape. Pasang ref yang dikembalikan pada pembungkus panel dan tombolnya. */
export function useDismiss<T extends HTMLElement>(open: boolean, close: () => void) {
  const box = useRef<T>(null);
  const latest = useRef(close);
  useEffect(() => { latest.current = close; });
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) latest.current(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") latest.current(); };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  return box;
}
