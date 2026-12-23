import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { geser } from "./gaya";

/** Isi adegan yang bergeser keluar ke kiri mulai frame `keluar`, sementara lautnya diam. */
export const Isi: React.FC<{ keluar?: number; children: ReactNode }> = ({ keluar, children }) => {
  const f = useCurrentFrame();
  const z = keluar === undefined ? 0 : geser(f, keluar, keluar + 11, 0, 1, (t) => t * t);
  return <AbsoluteFill style={{ translate: `${-190 * z}px 0px`, opacity: 1 - z }}>{children}</AbsoluteFill>;
};
