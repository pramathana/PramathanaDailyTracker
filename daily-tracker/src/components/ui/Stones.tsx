import { useId } from "react";
import type { Stone } from "@/lib/data/selectors";

export const STONE_COLOR: Record<Stone["key"], string> = { habits: "#c8b48f", trackers: "#e39178", tasks: "#62b8cf", schedule: "#2f7598" };
const SHAPE = [
  { y: 26, rx: 33, ry: 17, tilt: -4 }, { y: 61, rx: 45, ry: 20, tilt: 3 }, { y: 101, rx: 55, ry: 23, tilt: -2 }, { y: 147, rx: 70, ry: 27, tilt: 1 },
];
const SPECKS = [[-14, -4], [-3, 5], [6, -7], [16, 3], [-21, 4]];

/** Satu batu per jenis; bagian berwarna pekat adalah yang sudah selesai. Batu tanpa isi tampak pucat. */
export function Stones({ stones }: { stones: Stone[] }) {
  const id = useId().replace(/\W/g, "");
  const full = stones.some((s) => s.total > 0) && stones.every((s) => s.done === s.total);
  return (
    <svg viewBox="0 0 220 196" className={`h-auto w-full ${full ? "stones-full" : ""}`} aria-hidden>
      <defs>
        <radialGradient id={`${id}g`} cx="38%" cy="22%" r="80%"><stop stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#04202e" stopOpacity=".2" /></radialGradient>
        {SHAPE.map((s, i) => <clipPath key={i} id={`${id}${i}`}><ellipse cx={110} cy={s.y} rx={s.rx} ry={s.ry} /></clipPath>)}
      </defs>
      <g><ellipse className="ripple" cx={110} cy={174} rx={100} ry={13} strokeOpacity={0.22} /><ellipse className="ripple" cx={110} cy={173} rx={84} ry={9} strokeOpacity={0.4} /></g>
      <ellipse cx={110} cy={171} rx={68} ry={7} fill="#04202e" fillOpacity={0.16} />
      {SHAPE.map((s, i) => ({ s, i, stone: stones[i] })).reverse().map(({ s, i, stone }) => {
        const color = STONE_COLOR[stone.key];
        const box = { x: 110 - s.rx, y: s.y - s.ry, width: s.rx * 2, height: s.ry * 2 };
        return (
          <g key={stone.key} className="stone" style={{ animationDelay: `${(SHAPE.length - 1 - i) * 110 + 120}ms` }}><g transform={`rotate(${s.tilt} 110 ${s.y})`}>
            <g clipPath={`url(#${id}${i})`}>
              <rect {...box} fill={`color-mix(in oklab, ${color} 42%, var(--solid))`} />
              <rect {...box} className="stone-fill" fill={color} style={{ transform: `scaleX(${stone.total ? stone.done / stone.total : 0})` }} />
              {i === 0 && SPECKS.map(([x, y]) => <circle key={x} cx={110 + x} cy={s.y + y} r={1.2} fill="#5d4c2e" fillOpacity={0.45} />)}
            </g>
            <ellipse cx={110} cy={s.y} rx={s.rx} ry={s.ry} fill={`url(#${id}g)`} />
          </g></g>
        );
      })}
    </svg>
  );
}

export const StoneMark = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
    <ellipse cx="13" cy="4.6" rx="3.6" ry="2.2" fill="#c8b48f" /><ellipse cx="13" cy="9.4" rx="5.4" ry="2.7" fill="#e39178" />
    <ellipse cx="13" cy="15" rx="7.2" ry="3.1" fill="#62b8cf" /><ellipse cx="13" cy="21.2" rx="9.4" ry="3.5" fill="#2f7598" />
  </svg>
);
