import { Underline } from "@remotion/rough-notation";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import u from "../../ambil/ukuran-lain.json";
import { fontFamily, geser, POP } from "../bagian/gaya";
import { HP, Laptop } from "../bagian/HP";
import { Isi } from "../bagian/Isi";
import { Jari, Letup } from "../bagian/Jari";
import { Judul } from "../bagian/Judul";
import { Laut } from "../bagian/Laut";

export const CENTANG_HP = 54;
export const TIBA = 96;
export const LABEL = [116, 131, 146];

const L = { x: 78, y: 536, lebar: 924 }, H = { x: 560, y: 880, lebar: 436 };
const KL = L.lebar / 800, KH = H.lebar / 320;
const pusat = (o: { x: number; y: number }, k: number, c: { x: number; y: number; w: number; h: number }) => ({ x: o.x + (c.x + c.w / 2) * k, y: o.y + (c.y + c.h / 2) * k });
const DARI = pusat(H, KH, u["sinkron-hp"].centang), KE = pusat(L, KL, u["sinkron-laptop"].centang);
/** Lengkung perjalanan data dari HP ke laptop. */
const jalur = (t: number) => { const c = { x: 250, y: 1180 }, q = 1 - t; return { x: q * q * DARI.x + 2 * q * t * c.x + t * t * KE.x, y: q * q * DARI.y + 2 * q * t * c.y + t * t * KE.y }; };

export const Sinkron: React.FC = () => {
  const f = useCurrentFrame();
  const kirim = geser(f, CENTANG_HP + 8, TIBA, 0, 1, (t) => t * t * (3 - 2 * t));
  return (
    <AbsoluteFill name="Sinkron">
      <Laut awal={1320} />
      <Isi keluar={199}>
        <div style={{ position: "absolute", left: L.x, top: L.y, translate: `0px ${geser(f, 8, 34, 260, 0)}px`, opacity: geser(f, 8, 20) }}><Laptop layar={`layar/sinkron-laptop-${f >= TIBA ? 1 : 0}.png`} lebar={L.lebar} /></div>
        <div style={{ position: "absolute", left: H.x, top: H.y, translate: `0px ${geser(f, 16, 42, 1100, 0)}px` }}><HP layar={`layar/sinkron-hp-${f >= CENTANG_HP ? 1 : 0}.png`} lebar={H.lebar} asli={[320, 600]} skala={4} /></div>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const t = kirim - i * 0.055;
          if (t <= 0 || kirim >= 1) return null;
          const p = jalur(t), d = 34 - i * 4;
          return <div key={i} style={{ position: "absolute", left: p.x - d / 2, top: p.y - d / 2, width: d, height: d, borderRadius: "50%", background: i ? "#2c7781" : "#e39178", opacity: 1 - i * 0.13, border: i ? undefined : "4px solid #fff" }} />;
        })}
        <Letup {...DARI} d={44} p={geser(f, CENTANG_HP, CENTANG_HP + 26)} />
        {[0, 10].map((d) => <Letup key={d} {...KE} d={84} p={geser(f, TIBA + d, TIBA + d + 40, 0, 1, (t) => t * (1.6 - 0.6 * t))} warna="#e39178" />)}
        <Jari x={DARI.x} y={DARI.y + geser(f, 42, 53, 170, 0)} d={76} tekan={geser(f, CENTANG_HP - 5, CENTANG_HP) - geser(f, CENTANG_HP + 1, CENTANG_HP + 9)} tampak={geser(f, 42, 48) - geser(f, 68, 78)} />
        <div style={{ position: "absolute", left: 78, top: 1252, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24, fontFamily, fontWeight: 600, fontSize: 52, letterSpacing: "-0.015em" }}>
          {["Google Drive", "GitHub", "Bisa offline"].map((t, i) => (
            <div key={t} style={{ padding: "16px 36px 18px", borderRadius: 99, background: "#0b1b26", color: "#fff", transformOrigin: "0% 50%", scale: String(geser(f, LABEL[i], LABEL[i] + 16, 0.4, 1, POP)), opacity: geser(f, LABEL[i], LABEL[i] + 5) }}>{t}</div>
          ))}
        </div>
        <Judul masuk={12} baris={["HP dan laptop,", <><Underline key="s" color="#e39178" strokeWidth={11} progress={geser(f, 104, 124)}>isinya sama</Underline>.</>]} />
      </Isi>
    </AbsoluteFill>
  );
};
