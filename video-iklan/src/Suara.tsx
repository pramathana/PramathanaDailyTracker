import { Audio } from "@remotion/media";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { KENA } from "./adegan/01Buka";
import { HARI, TETES } from "./adegan/04Kebiasaan";
import { KETIK } from "./adegan/06Jurnal";
import { TEKAN } from "./adegan/08Tema";
import { CENTANG_HP, LABEL, TIBA } from "./adegan/09Sinkron";
import { DARAT, NAMA } from "./adegan/10Tutup";
import { geser } from "./bagian/gaya";

/** [frame global, berkas, volume, kecepatan]. Waktunya diambil dari adegannya, supaya gambar dan suara tidak bisa berpisah. */
type Bunyi = [number, string, number, number?];
const BUNYI: Bunyi[] = [
  [KENA, "plung-1", 1], [540, "plung-2", 0.85], [960, "plung-3", 0.85], [1320, "plung-4", 0.85],
  [KENA - 20, "desir", 0.22, 0.7], [140, "naik", 0.9],
  // Hari ini
  [305, "desir", 0.6], [334, "desir", 0.32, 1.25],
  ...[54, 96, 138].flatMap((c, i): Bunyi[] => [[300 + c, "klik", 0.7], [300 + c, `nada-${i + 1}`, 1]]),
  [454, "denting", 0.9],
  // Kebiasaan dan pelacak
  ...HARI.map((h, i): Bunyi => [540 + h, `letup-${i + 1}`, 0.95]),
  [638, "desir", 0.35, 1.2],
  ...TETES.map((t, i): Bunyi => [540 + t, `tetes-${i + 1}`, 0.95]),
  // Kalender, jurnal
  [720, "kibas", 0.7], [840, "kertas", 1], [840 + KETIK, "ketik", 1],
  // Tujuan, keseimbangan, insight
  [980, "kibas", 0.45], [1040, "kibas", 0.7], [1120, "kibas", 0.7],
  // Tema
  [1201, "desir", 0.5], [1200 + TEKAN, "sakelar", 0.8], [1200 + TEKAN + 2, "naik", 0.5, 1.6],
  // Sinkron
  [1328, "desir", 0.35], [1336, "desir", 0.4, 1.1], [1320 + CENTANG_HP, "klik", 0.7], [1320 + CENTANG_HP, "nada-1", 0.8], [1320 + TIBA, "nada-3", 0.7], [1320 + TIBA, "denting", 0.45],
  ...LABEL.map((l, i): Bunyi => [1320 + l, `letup-${i * 2 + 2}`, 1]),
  // Penutup
  ...DARAT.map((d, i): Bunyi => [1530 + d, `tumpuk-${i + 1}`, 0.85]), [1530 + DARAT[0], "plung-1", 0.45],
  [1530 + NAMA, "denting-akhir", 0.9],
];

export const Suara: React.FC = () => {
  const { durationInFrames: D } = useVideoConfig();
  return (
    <>
      <Audio name="Ombak" src={staticFile("sfx/ombak.wav")} trimBefore={60} volume={(f) => geser(f, 0, 40) * geser(f, D - 50, D - 2, 1, 0, (t) => t)} />
      {BUNYI.map(([f, nama, volume, laju = 1]) => (
        <Sequence key={`${nama}-${f}`} name={nama} from={f} layout="none"><Audio src={staticFile(`sfx/${nama}.wav`)} volume={volume} playbackRate={laju} /></Sequence>
      ))}
    </>
  );
};
