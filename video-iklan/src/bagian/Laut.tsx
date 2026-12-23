import { AbsoluteFill, useCurrentFrame } from "remotion";

const PAGI = { dasar: "linear-gradient(180deg, #e6eef1, #d6e3e9 50%, #c2d6df)", a: "rgb(120 194 220 / 0.5)", b: "rgb(58 132 168 / 0.26)" };
const MALAM = { dasar: "linear-gradient(180deg, #0c2e3e, #092432 50%, #061924)", a: "rgb(48 150 190 / 0.28)", b: "rgb(20 96 132 / 0.38)" };

/** Latar biru laut. Dua pendar air bergeser sangat pelan. `awal` = frame global awal adegan, supaya latarnya menyambung antaradegan. */
export const Laut: React.FC<{ awal?: number; malam?: boolean }> = ({ awal = 0, malam = false }) => {
  const f = useCurrentFrame() + awal;
  const w = malam ? MALAM : PAGI;
  const x = Math.sin(f / 150) * 60;
  const y = Math.cos(f / 190) * 50;
  return (
    <AbsoluteFill name="Laut" style={{ background: w.dasar, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1500, height: 1500, right: -520, top: -620, borderRadius: "50%", background: `radial-gradient(closest-side, ${w.a}, transparent)`, translate: `${x}px ${y}px` }} />
      <div style={{ position: "absolute", width: 1700, height: 1400, left: -680, bottom: -520, borderRadius: "50%", background: `radial-gradient(closest-side, ${w.b}, transparent)`, translate: `${-x}px ${-y}px` }} />
    </AbsoluteFill>
  );
};
