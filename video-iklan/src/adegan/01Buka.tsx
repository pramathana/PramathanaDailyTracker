import { Underline } from "@remotion/rough-notation";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Percik, Riak, TITIK } from "../bagian/Air";
import { SatuBatu } from "../bagian/Batu";
import { geser, POP } from "../bagian/gaya";
import { Judul } from "../bagian/Judul";
import { Laut } from "../bagian/Laut";

export const KENA = 90;
export const BATU_PERTAMA = 400;
/** Batu yang sudah diam naik turun pelan mengikuti air. Memakai frame global supaya adegan 1 dan 2 menyambung. */
export const apung = (global: number) => Math.sin(global / 22) * 7;

/** Laut malam. Batu pertama jatuh dan memecah permukaan. */
export const Buka: React.FC = () => {
  const f = useCurrentFrame();
  const jatuh = geser(f, KENA - 24, KENA, 0, 1, (t) => t * t);
  const celup = geser(f, KENA, KENA + 9) - geser(f, KENA + 9, KENA + 40, 0, 1, POP);
  return (
    <AbsoluteFill name="Buka">
      <Laut malam />
      {/* pantulan tenang di permukaan sebelum batunya datang */}
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 540 - 330 - i * 90 + Math.sin(f / 40 + i) * 26, top: TITIK.y + 24 + i * 58, width: 660 + i * 180, height: 3, borderRadius: 9, background: "linear-gradient(90deg, transparent, rgb(98 195 230 / 0.5), transparent)", opacity: (0.8 - i * 0.2) * geser(f, 0, 20) }} />)}
      <Riak {...TITIK} f={f - KENA} warna="#62c3e6" besar={1.15} />
      <Riak x={TITIK.x} y={TITIK.y + 40} f={f - KENA - 34} warna="#62c3e6" />
      {f > KENA - 24 && <SatuBatu i={3} lebar={BATU_PERTAMA} x={TITIK.x} y={-260 + (TITIK.y + 260) * jatuh + celup * 46 + apung(f) * geser(f, KENA, KENA + 40)} putar={(1 - jatuh) * -30} />}
      <Percik {...TITIK} f={f - KENA} warna="#a9e0f2" />
      <Judul warna="#eaf4f8" masuk={[6, 48]} baris={["Niatnya banyak.", <>Jadinya <Underline color="#e39178" strokeWidth={12} progress={geser(f, 68, 86)}>sedikit</Underline>.</>]} />
    </AbsoluteFill>
  );
};
