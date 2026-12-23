import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Percik, Riak } from "../bagian/Air";
import { BENTUK, SatuBatu } from "../bagian/Batu";
import { fontFamily, geser, POP } from "../bagian/gaya";
import { Laut } from "../bagian/Laut";

/** Frame tiap batu mendarat: dari yang terbawah ke yang teratas, urutan yang sama dengan sepanjang video. */
export const DARAT = [6, 20, 34, 48];
export const NAMA = 58;

const S = 3.5, X = 540, Y = 330; // viewBox batu 220×196 → 770×686
const Baris: React.FC<{ m: number; y: number; children: React.ReactNode; style: React.CSSProperties }> = ({ m, y, children, style }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily, color: "#0b1b26", whiteSpace: "nowrap", translate: `0px ${geser(f, m, m + 22, 70, 0)}px`, opacity: geser(f, m, m + 14), ...style }}>{children}</div>;
};

/** Keempat batu yang tadi jatuh satu per satu bertemu menjadi logo. */
export const Tutup: React.FC = () => {
  const f = useCurrentFrame();
  const air = Y + 174 * S;
  return (
    <AbsoluteFill name="Tutup">
      <Laut awal={1530} />
      <Riak x={X} y={air} f={f - DARAT[0]} />
      {[NAMA, NAMA + 65, NAMA + 130].map((d) => <Riak key={d} x={X} y={air} f={f - d} besar={0.8} />)}
      <div style={{ position: "absolute", left: X - 68 * S, top: Y + 164 * S, width: 136 * S, height: 14 * S, borderRadius: "50%", background: "rgb(4 32 46 / 0.16)", opacity: geser(f, 4, 12) }} />
      {[84, 100].map((r, i) => <div key={r} style={{ position: "absolute", left: X - (r + Math.sin(f / 26) * 5) * S, top: air - (9 + i * 4) * S, width: (r + Math.sin(f / 26) * 5) * 2 * S, height: (9 + i * 4) * 2 * S, borderRadius: "50%", border: "4px solid #1a7ba5", opacity: (0.4 - i * 0.17) * geser(f, 20, 60) }} />)}
      {[3, 2, 1, 0].map((i, urut) => {
        const kena = DARAT[urut];
        if (f < kena - 18) return null;
        const jatuh = geser(f, kena - 18, kena, 0, 1, (t) => t * t);
        // setiap pendaratan menekan semua batu yang sudah ada sedikit
        const tekan = DARAT.slice(urut).reduce((n, k, j) => n + (geser(f, k, k + 4) - geser(f, k + 4, k + 20, 0, 1, POP)) * (j ? 7 : 12), 0);
        return <SatuBatu key={i} i={i} lebar={BENTUK[i].rx * 2 * S} x={X} y={Y + BENTUK[i].y * S - (1 - jatuh) * 1100 + tekan} putar={(1 - jatuh) * (urut % 2 ? 26 : -26)} />;
      })}
      <Percik x={X} y={air - 40} f={f - DARAT[0]} />
      <Baris m={NAMA} y={1090} style={{ fontSize: 158, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1 }}>Daily Tracker</Baris>
      <Baris m={NAMA + 3} y={1262} style={{ fontSize: 66, fontWeight: 500, letterSpacing: "-0.015em", color: "#425865" }}>Gratis. Tanpa iklan.</Baris>
      <Baris m={NAMA + 6} y={1376} style={{ fontSize: 60, fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1.16 }}><span style={{ display: "inline-block", padding: "22px 52px 26px", borderRadius: 56, background: "#0b1b26", color: "#fff" }}>pramathana.github.io/<br />PramathanaDailyTracker</span></Baris>
    </AbsoluteFill>
  );
};
