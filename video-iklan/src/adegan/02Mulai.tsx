import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Riak, TITIK } from "../bagian/Air";
import { SatuBatu } from "../bagian/Batu";
import { geser } from "../bagian/gaya";
import { Judul } from "../bagian/Judul";
import { Laut } from "../bagian/Laut";
import { apung, BATU_PERTAMA } from "./01Buka";

/** Pagi. Batu yang tadi jatuh sekarang diam di air. */
export const Mulai: React.FC = () => {
  const f = useCurrentFrame();
  const pergi = geser(f, 134, 150, 0, 1, (t) => t * t);
  return (
    <AbsoluteFill name="Mulai">
      <Laut awal={150} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - pergi, translate: `0px ${pergi * 260}px` }}>
        <div style={{ position: "absolute", left: TITIK.x - 230, top: TITIK.y + 52, width: 460, height: 44, borderRadius: "50%", background: "rgb(4 32 46 / 0.16)" }} />
        {[-10, 34, 78].map((d) => <Riak key={d} x={TITIK.x} y={TITIK.y + 60} f={f - d} besar={0.75} />)}
        <SatuBatu i={3} lebar={BATU_PERTAMA} x={TITIK.x} y={TITIK.y + apung(f + 150)} />
      </div>
      <Judul baris={["Mulai dari", "satu hal kecil."]} masuk={10} keluar={136} />
    </AbsoluteFill>
  );
};
