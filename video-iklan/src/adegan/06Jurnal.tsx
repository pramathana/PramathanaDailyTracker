import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import u from "../../ambil/ukuran-lain.json";
import { geser } from "../bagian/gaya";
import { Judul } from "../bagian/Judul";
import { Laut } from "../bagian/Laut";

/** Mulai mengetik, 2,1 frame per huruf. Sama dengan ketik.wav di ambil/suara.mjs. */
export const KETIK = 32;
const S = 920 / u.jurnal.w;
const N = u.jurnal.tulisan.length;

export const Jurnal: React.FC = () => {
  const f = useCurrentFrame();
  const buka = geser(f, 0, 26);
  const huruf = Math.max(0, Math.min(N, Math.floor((f - KETIK) / 2.1) + 1));
  const t = u.jurnal.teks;
  return (
    <AbsoluteFill name="Jurnal" style={{ perspective: 2600 }}>
      <Laut awal={840} />
      {/* lembar lama di bawahnya, supaya terlihat seperti buku */}
      <div style={{ position: "absolute", left: 104, top: 520, width: 872, height: 1500, borderRadius: 70, background: "rgb(255 255 255 / 0.55)", rotate: "-1.6deg", opacity: buka }} />
      {/* mendekat ke tulisan begitu mulai mengetik */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: "134px 500px", scale: String(geser(f, 24, 60, 1, 1.24)) }}>
      <div style={{ position: "absolute", left: 80, top: 500, width: 920, height: 1500, borderRadius: 70, background: "rgb(255 255 255 / 0.96)", boxShadow: "0 40px 80px -40px rgb(8 54 80 / 0.5)", transformOrigin: "0% 50%", transform: `translateX(${(1 - buka) * 260}px) rotateY(${(1 - buka) * -72}deg)`, opacity: geser(f, 0, 7) }}>
        <Img src={staticFile("layar/jurnal.png")} style={{ width: 920, display: "block" }} />
        {huruf > 0 && <Img src={staticFile(`layar/ketik-${huruf}.png`)} style={{ position: "absolute", left: t.x * S, top: t.y * S, width: t.w * S, height: t.h * S }} />}
      </div>
      </div>
      <Judul masuk={6} baris={["Tulis", "sebelum lupa."]} />
    </AbsoluteFill>
  );
};
