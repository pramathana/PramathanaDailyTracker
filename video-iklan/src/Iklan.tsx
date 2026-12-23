import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Buka } from "./adegan/01Buka";
import { Mulai } from "./adegan/02Mulai";
import { HariIni } from "./adegan/03HariIni";
import { Kebiasaan } from "./adegan/04Kebiasaan";
import { Kalender } from "./adegan/05Kalender";
import { Jurnal } from "./adegan/06Jurnal";
import { Arah } from "./adegan/07Arah";
import { Tema } from "./adegan/08Tema";
import { Sinkron } from "./adegan/09Sinkron";
import { Tutup } from "./adegan/10Tutup";
import { BatuJatuh, BibirRiak, bukaRiak } from "./bagian/Air";
import { Suara } from "./Suara";

/** Isi yang terbuka dari titik jatuh batu. */
const LewatRiak: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <><AbsoluteFill style={{ clipPath: bukaRiak(f) }}>{children}</AbsoluteFill><BibirRiak f={f} /></>;
};
/** Adegan yang diganti lewat riak tetap diam di bawahnya selama 30 frame. */
const SISA = 30;

export const Iklan: React.FC = () => (
  <AbsoluteFill style={{ background: "#061924" }}>
    <Sequence name="1 Buka" durationInFrames={150 + SISA}><Buka /></Sequence>
    <Sequence name="2 Mulai" from={150} durationInFrames={150}><LewatRiak><Mulai /></LewatRiak></Sequence>
    <Sequence name="3 Hari ini" from={300} durationInFrames={240 + SISA}><HariIni /></Sequence>
    <Sequence name="4 Kebiasaan" from={540} durationInFrames={180}><LewatRiak><Kebiasaan /></LewatRiak></Sequence>
    <Sequence name="5 Kalender" from={720} durationInFrames={120}><Kalender /></Sequence>
    <Sequence name="6 Jurnal" from={840} durationInFrames={120 + SISA}><Jurnal /></Sequence>
    <Sequence name="7 Arah" from={960} durationInFrames={240}><LewatRiak><Arah /></LewatRiak></Sequence>
    <Sequence name="8 Tema" from={1200} durationInFrames={120 + SISA}><Tema /></Sequence>
    <Sequence name="9 Sinkron" from={1320} durationInFrames={210}><LewatRiak><Sinkron /></LewatRiak></Sequence>
    <Sequence name="10 Tutup" from={1530} durationInFrames={270}><Tutup /></Sequence>
    <Sequence name="Batu biru muda" from={510} durationInFrames={120}><BatuJatuh i={2} kena={30} /></Sequence>
    <Sequence name="Batu koral" from={930} durationInFrames={120}><BatuJatuh i={1} kena={30} /></Sequence>
    <Sequence name="Batu pasir" from={1290} durationInFrames={120}><BatuJatuh i={0} kena={30} /></Sequence>
    <Suara />
  </AbsoluteFill>
);
