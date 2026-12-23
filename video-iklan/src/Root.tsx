import { Composition, Folder } from "remotion";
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
import { Iklan } from "./Iklan";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Iklan" component={Iklan} width={1080} height={1920} fps={60} durationInFrames={1800} />
    <Folder name="Adegan">
      <Composition id="A01-Buka" component={Buka} width={1080} height={1920} fps={60} durationInFrames={150} />
      <Composition id="A02-Mulai" component={Mulai} width={1080} height={1920} fps={60} durationInFrames={150} />
      <Composition id="A03-HariIni" component={HariIni} width={1080} height={1920} fps={60} durationInFrames={240} />
      <Composition id="A04-Kebiasaan" component={Kebiasaan} width={1080} height={1920} fps={60} durationInFrames={180} />
      <Composition id="A05-Kalender" component={Kalender} width={1080} height={1920} fps={60} durationInFrames={120} />
      <Composition id="A06-Jurnal" component={Jurnal} width={1080} height={1920} fps={60} durationInFrames={120} />
      <Composition id="A07-Arah" component={Arah} width={1080} height={1920} fps={60} durationInFrames={240} />
      <Composition id="A08-Tema" component={Tema} width={1080} height={1920} fps={60} durationInFrames={120} />
      <Composition id="A09-Sinkron" component={Sinkron} width={1080} height={1920} fps={60} durationInFrames={210} />
      <Composition id="A10-Tutup" component={Tutup} width={1080} height={1920} fps={60} durationInFrames={270} />
    </Folder>
  </>
);
