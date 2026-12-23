import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SatuBatu } from "./Batu";
import { geser } from "./gaya";

/** Riak lonjong yang melebar dari satu titik di permukaan air. `f` = frame sejak batu menyentuh air. */
export const Riak: React.FC<{ x: number; y: number; f: number; warna?: string; besar?: number }> = ({ x, y, f, warna = "#1a7ba5", besar = 1 }) => (
  <>
    {[0, 9, 20].map((d, i) => {
      const p = geser(f, d, d + 62 + i * 6);
      if (p <= 0 || p >= 1) return null;
      const w = 1500 * besar * p;
      return <div key={d} style={{ position: "absolute", left: x - w / 2, top: y - w * 0.17, width: w, height: w * 0.34, borderRadius: "50%", border: `${7 * (1 - p) + 1.5}px solid ${warna}`, opacity: 0.75 * (1 - p) }} />;
    })}
  </>
);

const PERCIK = [[-250, 330], [-165, 470], [-70, 560], [40, 600], [130, 500], [215, 390], [300, 250]];
/** Titik air yang terlempar lalu jatuh lagi. */
export const Percik: React.FC<{ x: number; y: number; f: number; warna?: string }> = ({ x, y, f, warna = "#62b8cf" }) => (
  <>
    {PERCIK.map(([vx, vy], i) => {
      const t = f / 60, naik = vy * 3.1 * t - 3300 * t * t;
      if (f < 0 || (naik < -4 && t > 0.05)) return null;
      const d = 40 - (i % 3) * 10;
      return <div key={vx} style={{ position: "absolute", left: x + vx * 1.7 * t - d / 2, top: y - naik - d / 2, width: d, height: d * 1.15, borderRadius: "50%", background: warna }} />;
    })}
  </>
);

/** Titik jatuh batu di layar; juga pusat pergantian adegan. */
export const TITIK = { x: 540, y: 1150 };

/** Batu jatuh dari atas dan menyentuh air tepat di frame `kena`, lalu tenggelam. Dipasang di atas dua adegan yang berganti. */
export const BatuJatuh: React.FC<{ i: number; kena: number }> = ({ i, kena }) => {
  const f = useCurrentFrame();
  const jatuh = geser(f, kena - 20, kena, 0, 1, (t) => t * t);
  const tenggelam = geser(f, kena, kena + 16, 0, 1, (t) => t);
  return (
    <AbsoluteFill>
      <Riak {...TITIK} f={f - kena} />
      {tenggelam < 1 && <SatuBatu i={i} lebar={300} x={TITIK.x} y={-200 + (TITIK.y + 200) * jatuh + tenggelam * 70} opacity={1 - tenggelam} putar={(1 - jatuh) * -38} />}
      <Percik {...TITIK} f={f - kena} />
    </AbsoluteFill>
  );
};

/** Membuka isinya dari titik jatuh batu, mengikuti riak yang membesar. `f` = frame sejak batu kena air. */
export const bukaRiak = (f: number) => {
  const p = lebar(f);
  return p >= 1 ? undefined : `ellipse(${RX * p}px ${RY * p}px at ${TITIK.x}px ${TITIK.y}px)`;
};
const RX = 1300, RY = 1500, LAMA = 30;
const lebar = (f: number) => geser(f, 0, LAMA, 0, 1, (t) => t * (0.45 + 0.55 * t));
/** Bibir air di tepi bukaan, supaya pergantiannya terbaca sebagai gelombang, bukan potongan. */
export const BibirRiak: React.FC<{ f: number }> = ({ f }) => {
  const p = lebar(f);
  if (p <= 0 || p >= 1) return null;
  return <div style={{ position: "absolute", left: TITIK.x - RX * p, top: TITIK.y - RY * p, width: RX * p * 2, height: RY * p * 2, borderRadius: "50%", boxShadow: "inset 0 0 0 10px rgb(255 255 255 / 0.85), inset 0 0 70px 26px rgb(98 184 207 / 0.55), 0 0 60px 18px rgb(26 123 165 / 0.35)" }} />;
};
