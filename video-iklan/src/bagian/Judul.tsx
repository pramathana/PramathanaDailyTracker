import type { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { EASE, fontFamily, geser } from "./gaya";

/** Judul dua baris di area aman atas. Baris naik bergantian, lalu keluar ke atas. */
export const Judul: React.FC<{ baris: ReactNode[]; masuk: number | number[]; keluar?: number; warna?: string }> = ({ baris, masuk, keluar, warna = "#0b1b26" }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 226, fontFamily, fontWeight: 700, fontSize: 122, lineHeight: 1.04, letterSpacing: "-0.035em", color: warna, whiteSpace: "nowrap" }}>
      {baris.map((b, i) => {
        const m = Array.isArray(masuk) ? masuk[i] : masuk + i * 5;
        const a = geser(f, m, m + 20);
        const z = keluar === undefined ? 0 : geser(f, keluar + i * 2, keluar + i * 2 + 10, 0, 1, (t) => t * t);
        const diam = a >= 1 && z === 0; // sorotan boleh melewati tepi baris hanya saat barisnya sudah diam
        return (
          <div key={i} style={{ overflow: diam ? "visible" : "hidden", padding: "0 12px 22px", margin: "0 -12px -22px" }}>
            <div style={{ translate: `0px ${(1 - a) * 165 - z * 150}px`, opacity: EASE(a) * (1 - z) }}>{b}</div>
          </div>
        );
      })}
    </div>
  );
};
