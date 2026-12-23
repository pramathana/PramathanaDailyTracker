import { Highlight } from "@remotion/rough-notation";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import u from "../../ambil/ukuran-lain.json";
import { geser, POP } from "../bagian/gaya";
import { Isi } from "../bagian/Isi";
import { Letup } from "../bagian/Jari";
import { Judul } from "../bagian/Judul";
import { Kaca, Potong } from "../bagian/Kaca";
import { Laut } from "../bagian/Laut";

/** Tiap kolom hari menyala bergantian; suaranya satu letupan per hari (lihat Suara.tsx). */
export const HARI = [0, 1, 2, 3, 4, 5, 6].map((i) => 24 + i * 12);
export const TETES = [114, 126, 138, 150, 162];

const S = 920 / u.pekan.w;
const SA = 800 / u.air.w;

export const Kebiasaan: React.FC = () => {
  const f = useCurrentFrame();
  const naik = geser(f, 98, 114, 900, 0);
  const air = 3 + TETES.filter((t) => f >= t).length;
  return (
    <AbsoluteFill name="Kebiasaan">
      <Laut awal={540} />
      <Isi keluar={169}>
        <Kaca x={80} y={506} w={920} h={u.pekan.h * S - 30}>
          <Potong gambar="pekan-kosong" penuh={u.pekan} s={S} />
          {u.pekan.titik.map((t, n) => {
            if (!t.nyala) return null;
            const mulai = HARI[n % 7] + Math.floor(n / 7) * 2;
            if (f < mulai) return <div key={n} style={{ position: "absolute", left: t.x * S, top: t.y * S, width: t.w * S, height: t.h * S, borderRadius: "50%", background: "rgb(255 255 255 / 0.85)", boxShadow: "inset 0 0 0 3px rgb(11 48 68 / 0.13)" }} />;
            return <Potong key={n} gambar="pekan-isi" penuh={u.pekan} s={S} k={t} style={{ scale: String(geser(f, mulai, mulai + 14, 0.35, 1, POP)), borderRadius: "50%" }} />;
          })}
        </Kaca>
        <Kaca x={80} y={1376} w={920} h={u.air.h * SA + 60} style={{ translate: `0px ${naik}px` }}>
          <div style={{ position: "absolute", left: 60, top: 32 }}>
            <Potong gambar={`air-${air}`} penuh={u.air} s={SA} />
            {TETES.map((t, i) => { const k = u.air.unit[3 + i]; return <Letup key={t} x={(k.x + k.w / 2) * SA} y={(k.y + k.h / 2) * SA} d={56} p={geser(f, t, t + 22)} warna="#1a7ba5" />; })}
          </div>
        </Kaca>
        <Judul masuk={12} baris={["Kebiasaan baik,", <>terlihat <Highlight color="rgb(227 145 120 / 0.5)" progress={geser(f, 40, 62)}>tiap hari</Highlight>.</>]} />
      </Isi>
    </AbsoluteFill>
  );
};
