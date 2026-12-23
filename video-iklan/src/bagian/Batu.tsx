import { useId } from "react";

/** Digambar ulang dari daily-tracker/src/components/ui/Stones.tsx; di sini isinya digerakkan per frame. */
export const BENTUK = [
  { warna: "#c8b48f", y: 26, rx: 33, ry: 17, tilt: -4 }, { warna: "#e39178", y: 61, rx: 45, ry: 20, tilt: 3 },
  { warna: "#62b8cf", y: 101, rx: 55, ry: 23, tilt: -2 }, { warna: "#2f7598", y: 147, rx: 70, ry: 27, tilt: 1 },
];
const BINTIK = [[-14, -4], [-3, 5], [6, -7], [16, 3], [-21, 4]];

/** `isi`: 0–1 untuk [kebiasaan, pelacak, tugas, jadwal], dari batu teratas ke terbawah. `lompat`: geser naik per batu. */
export const Batu: React.FC<{ isi: number[]; lompat?: number[]; riak?: number }> = ({ isi, lompat = [0, 0, 0, 0], riak = 0 }) => {
  const id = useId().replace(/\W/g, "");
  return (
    <svg viewBox="0 0 220 196" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}g`} cx="38%" cy="22%" r="80%"><stop stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#04202e" stopOpacity=".2" /></radialGradient>
        {BENTUK.map((s, i) => <clipPath key={s.warna} id={`${id}${i}`}><ellipse cx={110} cy={s.y} rx={s.rx} ry={s.ry} /></clipPath>)}
      </defs>
      <ellipse cx={110} cy={174} rx={100 + riak * 8} ry={13 + riak * 1.2} fill="none" stroke="#1a7ba5" strokeWidth={1.5} strokeOpacity={0.22} />
      <ellipse cx={110} cy={173} rx={84 + riak * 6} ry={9 + riak} fill="none" stroke="#1a7ba5" strokeWidth={1.5} strokeOpacity={0.4} />
      <ellipse cx={110} cy={171} rx={68} ry={7} fill="#04202e" fillOpacity={0.16} />
      {BENTUK.map((s, i) => ({ s, i })).reverse().map(({ s, i }) => {
        const kotak = { x: 110 - s.rx, y: s.y - s.ry, width: s.rx * 2, height: s.ry * 2 };
        return (
          <g key={s.warna} transform={`translate(0 ${-lompat[i]}) rotate(${s.tilt} 110 ${s.y})`}>
            <g clipPath={`url(#${id}${i})`}>
              <rect {...kotak} fill={`color-mix(in oklab, ${s.warna} 42%, #f3f7f9)`} />
              <rect {...kotak} width={kotak.width * isi[i]} fill={s.warna} />
              {i === 0 && BINTIK.map(([x, y]) => <circle key={x} cx={110 + x} cy={s.y + y} r={1.2} fill="#5d4c2e" fillOpacity={0.45} />)}
            </g>
            <ellipse cx={110} cy={s.y} rx={s.rx} ry={s.ry} fill={`url(#${id}g)`} />
          </g>
        );
      })}
    </svg>
  );
};

/** Satu batu saja, selebar 100% wadahnya. Titik (0,0) di tengah batu. */
export const SatuBatu: React.FC<{ i: number; lebar: number; x: number; y: number; opacity?: number; putar?: number }> = ({ i, lebar, x, y, opacity = 1, putar = 0 }) => {
  const id = useId().replace(/\W/g, "");
  const s = BENTUK[i];
  const h = (lebar * s.ry) / s.rx;
  return (
    <svg viewBox={`${-s.rx} ${-s.ry} ${s.rx * 2} ${s.ry * 2}`} style={{ position: "absolute", left: x - lebar / 2, top: y - h / 2, width: lebar, height: h, overflow: "visible", opacity, rotate: `${s.tilt + putar}deg` }}>
      <defs><radialGradient id={id} cx="38%" cy="22%" r="80%"><stop stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#04202e" stopOpacity=".2" /></radialGradient></defs>
      <ellipse rx={s.rx} ry={s.ry} fill={s.warna} />
      {i === 0 && BINTIK.map(([a, b]) => <circle key={a} cx={a} cy={b} r={1.2} fill="#5d4c2e" fillOpacity={0.45} />)}
      <ellipse rx={s.rx} ry={s.ry} fill={`url(#${id})`} />
    </svg>
  );
};
