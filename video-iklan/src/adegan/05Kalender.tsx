import { AbsoluteFill, useCurrentFrame } from "remotion";
import u from "../../ambil/ukuran-lain.json";
import { fontFamily, geser, POP } from "../bagian/gaya";
import { Isi } from "../bagian/Isi";
import { Judul } from "../bagian/Judul";
import { Kaca, Potong } from "../bagian/Kaca";
import { Laut } from "../bagian/Laut";

const S = 920 / u.kalender.w;

/** Tanggal muncul beruntun dari kiri atas sambil kamera mundur sampai sebulan penuh terlihat. */
export const Kalender: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill name="Kalender">
      <Laut awal={720} />
      <Isi keluar={109}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "80px 520px", scale: String(geser(f, 0, 52, 1.55, 1)), opacity: geser(f, 0, 8) }}>
          <Kaca x={80} y={520} w={920} h={u.kalender.h * S + 104}>
            <div style={{ position: "absolute", left: 40, top: 34, fontFamily, fontWeight: 700, fontSize: 60, letterSpacing: "-0.02em", color: "#0b1b26" }}>Desember 2026</div>
            <div style={{ position: "absolute", left: 0, top: 104 }}>
              <Potong gambar="kalender-kosong" penuh={u.kalender} s={S} />
              {u.kalender.sel.map((k, n) => {
                const m = 4 + ((n % 7) + Math.floor(n / 7)) * 4;
                return f >= m && <Potong key={n} gambar="kalender-isi" penuh={u.kalender} s={S} k={k} style={{ scale: String(geser(f, m, m + 16, 0.4, 1, POP)), opacity: geser(f, m, m + 6) }} />;
              })}
            </div>
          </Kaca>
        </div>
        <Judul masuk={6} baris={["Sebulan dalam", "satu layar."]} />
      </Isi>
    </AbsoluteFill>
  );
};
