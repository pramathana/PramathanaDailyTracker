import { Highlight } from "@remotion/rough-notation";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import u from "../../ambil/ukuran-lain.json";
import { fontFamily, geser, POP } from "../bagian/gaya";
import { Isi } from "../bagian/Isi";
import { Judul } from "../bagian/Judul";
import { Kaca, Potong, Sapu } from "../bagian/Kaca";
import { Laut } from "../bagian/Laut";

const STABILO = "rgb(227 145 120 / 0.5)";
const masukDari = (f: number) => ({ translate: `${geser(f, 0, 20, 420, 0)}px 0px`, opacity: geser(f, 0, 9) });

const Tujuan: React.FC = () => {
  const f = useCurrentFrame();
  const S = 2.26, w = u.tujuan.w * S, b = u.tujuan.batang, a = u.tujuan.angka;
  return (
    <Isi keluar={69}>
      <Kaca x={(1080 - w) / 2} y={500} w={w} h={u.tujuan.h * S} style={masukDari(f)}>
        <Potong gambar="tujuan-kosong" penuh={u.tujuan} s={S} k={{ x: 0, y: 0, w: u.tujuan.w, h: b.y }} />
        <Sapu nama="tujuan" penuh={u.tujuan} s={S} k={{ x: b.x, y: b.y, w: b.w, h: b.h }} p={geser(f, 14, 46)} />
        <Potong gambar="tujuan-isi" penuh={u.tujuan} s={S} k={{ x: 0, y: b.y + b.h, w: u.tujuan.w, h: u.tujuan.h - b.y - b.h }} />
        <div style={{ position: "absolute", left: a.x * S, top: a.y * S, fontFamily, fontWeight: 700, fontSize: 72 * S, lineHeight: 1, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", color: "#0b1b26" }}>{Math.round(geser(f, 10, 46, 0, u.tujuan.nilai))}%</div>
      </Kaca>
      <Judul masuk={4} baris={[<Highlight key="k" color={STABILO} progress={geser(f, 20, 36)}>Kejar</Highlight>, "tujuan."]} />
    </Isi>
  );
};

const irisan = (r: number, a0: number, a1: number) => `M0,0 L${r * Math.cos(a0)},${r * Math.sin(a0)} A${r},${r} 0 0 1 ${r * Math.cos(a1)},${r * Math.sin(a1)} Z`;

/** Roda digambar ulang dari LifeWheel.tsx dengan nilai dan warna yang dibaca dari aplikasi. */
const Seimbang: React.FC = () => {
  const f = useCurrentFrame();
  const R = 300, langkah = (Math.PI * 2) / u.roda.length;
  return (
    <Isi keluar={69}>
      <Kaca x={80} y={500} w={920} h={1070} style={masukDari(f)}>
        <svg viewBox="-330 -330 660 660" style={{ position: "absolute", left: 130, top: 30, width: 660, height: 660, rotate: `${geser(f, 0, 44, -70, 0)}deg` }}>
          {[0.25, 0.5, 0.75, 1].map((k) => <circle key={k} r={R * k} fill="none" stroke="rgb(11 48 68 / 0.13)" strokeWidth={2.5} />)}
          {u.roda.map((a, i) => {
            const a0 = -Math.PI / 2 + i * langkah;
            return <g key={a.nama}><path d={irisan(R, a0, a0 + langkah)} fill="none" stroke="rgb(11 48 68 / 0.13)" strokeWidth={2.5} /><path d={irisan(Math.max(0.01, ((R * a.nilai) / 100) * geser(f, 8 + i * 4, 30 + i * 4, 0, 1, POP)), a0, a0 + langkah)} fill={a.warna} fillOpacity={0.9} stroke="#f3f7f9" strokeWidth={3} /></g>;
          })}
        </svg>
        <div style={{ position: "absolute", left: 56, right: 56, top: 726, display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 56, rowGap: 26, fontFamily, fontSize: 44, color: "#0b1b26", letterSpacing: "-0.01em" }}>
          {u.roda.map((a, i) => (
            <div key={a.nama} style={{ display: "flex", alignItems: "center", gap: 18, opacity: geser(f, 14 + i * 4, 26 + i * 4) }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: a.warna, flex: "none" }} /><span style={{ flex: 1, fontWeight: 500 }}>{a.nama}</span><span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{a.nilai}%</span>
            </div>
          ))}
        </div>
      </Kaca>
      <Judul masuk={4} baris={[<Highlight key="j" color={STABILO} progress={geser(f, 20, 36)}>Jaga</Highlight>, "keseimbangan."]} />
    </Isi>
  );
};

const Pola: React.FC = () => {
  const f = useCurrentFrame();
  const S = 920 / u.tren.w, g = u.tren.grafik;
  const p = geser(f, 10, 52, 0, 1, (t) => 1 - (1 - t) ** 2);
  return (
    <Isi keluar={69}>
      <Kaca x={80} y={500} w={920} h={u.tren.h * S} style={masukDari(f)}><Sapu nama="tren" penuh={u.tren} s={S} p={(g.x - 6 + (g.w + 14) * p) / u.tren.w} /></Kaca>
      <Kaca x={80} y={500 + u.tren.h * S + 28} w={920} h={u.rasio.h * S} style={{ translate: `${geser(f, 5, 25, 420, 0)}px 0px`, opacity: geser(f, 5, 14) }}>
        <Potong gambar="rasio-kosong" penuh={u.rasio} s={S} />
        {u.rasio.batang.map((b, i) => { const m = 16 + i * 4, k = geser(f, m, m + 28); return k > 0 && <Potong key={i} gambar="rasio-isi" penuh={u.rasio} s={S} k={{ ...b, w: b.w * k }} style={{ borderRadius: 99 }} />; })}
      </Kaca>
      <Judul masuk={4} baris={[<Highlight key="b" color={STABILO} progress={geser(f, 20, 36)}>Baca</Highlight>, "polanya."]} />
    </Isi>
  );
};

/** Tiga kartu, masing-masing 80 frame. */
export const Arah: React.FC = () => (
  <AbsoluteFill name="Arah">
    <Laut awal={960} />
    <Sequence name="Tujuan" durationInFrames={80}><Tujuan /></Sequence>
    <Sequence name="Keseimbangan" from={80} durationInFrames={80}><Seimbang /></Sequence>
    <Sequence name="Insight" from={160} durationInFrames={80}><Pola /></Sequence>
  </AbsoluteFill>
);
