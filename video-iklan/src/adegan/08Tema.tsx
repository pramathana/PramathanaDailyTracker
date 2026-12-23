import { AbsoluteFill, useCurrentFrame } from "remotion";
import u from "../../ambil/ukuran-lain.json";
import { geser } from "../bagian/gaya";
import { HP } from "../bagian/HP";
import { Jari, Letup } from "../bagian/Jari";
import { Judul } from "../bagian/Judul";
import { Laut } from "../bagian/Laut";

export const TEKAN = 30;
const LEBAR = 760, X = 160, Y = 560, K = LEBAR / 390;
const TOMBOL = { x: X + (u.tema.x + u.tema.w / 2) * K, y: Y + (u.tema.y + u.tema.h / 2) * K };

const Layar: React.FC<{ malam: boolean }> = ({ malam }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Laut awal={1200} malam={malam} />
      <div style={{ position: "absolute", left: X, top: Y, translate: `0px ${geser(f, 0, 22, 1450, 0)}px` }}><HP layar={`layar/tema-${malam ? "gelap" : "terang"}.png`} lebar={LEBAR} malam={malam} /></div>
      <Judul masuk={4} baris={["Nyaman siang", "dan malam."]} warna={malam ? "#eaf4f8" : undefined} />
    </AbsoluteFill>
  );
};

/** Gelap menyebar melingkar dari tombolnya, sama seperti di aplikasi. */
export const Tema: React.FC = () => {
  const f = useCurrentFrame();
  const r = geser(f, TEKAN, TEKAN + 34, 0, 2100, (t) => t * (0.4 + 0.6 * t));
  return (
    <AbsoluteFill name="Tema">
      <Layar malam={false} />
      {r > 0 && <AbsoluteFill style={{ clipPath: `circle(${r}px at ${TOMBOL.x}px ${TOMBOL.y}px)` }}><Layar malam /></AbsoluteFill>}
      <Letup {...TOMBOL} d={110} p={geser(f, TEKAN, TEKAN + 26)} warna="#62c3e6" />
      <Jari x={TOMBOL.x} y={TOMBOL.y + geser(f, 14, 28, 260, 0)} tekan={geser(f, TEKAN - 5, TEKAN) - geser(f, TEKAN + 1, TEKAN + 9)} tampak={geser(f, 14, 20) - geser(f, TEKAN + 10, TEKAN + 20)} />
    </AbsoluteFill>
  );
};
