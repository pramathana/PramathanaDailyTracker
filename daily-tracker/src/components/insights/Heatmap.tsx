import { GlassCard } from "@/components/glass/GlassCard";
import { longDate, monthName } from "@/domain/dates";

type Cell = { date: string; score: number | null };
const opacity = (score: number) => 0.25 + (score / 100) * 0.75;
const swatch = (score: number | null) => (score === null ? { background: "var(--ring-track)" } : { background: "var(--sea)", opacity: opacity(score) });

/** Satu kolom per pekan (Senin di atas). Kotak melebar mengikuti kartu, sampai batas supaya tetap terbaca sebagai pola. */
export function Heatmap({ cells, title = "Konsistensi" }: { cells: Cell[]; title?: string }) {
  const weeks = Math.ceil(cells.length / 7);
  const months = Array.from({ length: weeks }, (_, w) => {
    const m = monthName(cells[w * 7].date);
    return w === 0 || m !== monthName(cells[(w - 1) * 7].date) ? m : "";
  });
  // label kolom pertama disembunyikan bila bulan berikutnya terlalu dekat
  if (months.slice(1, 3).some(Boolean)) months[0] = "";
  const cols = { gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` };
  return (
    <GlassCard as="section" className="flex flex-col p-5">
      <h2 className="card-title mb-3">{title}</h2>
      <div className="grid w-full grid-cols-[auto_1fr] gap-x-2 gap-y-1.5" style={{ maxWidth: `${weeks * 2.7 + 3}rem` }}>
        <span />
        <div className="muted grid h-4 text-xs" style={cols} aria-hidden>
          {months.map((m, i) => <span key={i} className="w-0 whitespace-nowrap">{m}</span>)}
        </div>
        <div className="muted grid grid-rows-7 text-xs leading-none" aria-hidden>
          {["Sen", "", "Rab", "", "Jum", "", ""].map((d, i) => <span key={i} className="flex items-center">{d}</span>)}
        </div>
        <ul className="grid grid-flow-col grid-rows-7 gap-[3px] sm:gap-1" style={cols}>
          {cells.map((c, i) => {
            const label = `${longDate(c.date)}: ${c.score === null ? "tidak ada data" : `${c.score}%`}`;
            return <li key={c.date} className="fade aspect-square rounded-[22%]" aria-label={label} title={label} style={{ ...swatch(c.score), animationDelay: `${Math.floor(i / 7) * 16}ms` }} />;
          })}
        </ul>
      </div>
      <div className="muted mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" aria-hidden>
        <span className="flex items-center gap-1.5"><Swatch v={null} />Tidak ada data</span>
        <span className="flex items-center gap-1.5">0%{[0, 33, 66, 100].map((v) => <Swatch key={v} v={v} />)}100%</span>
      </div>
    </GlassCard>
  );
}

const Swatch = ({ v }: { v: number | null }) => <span className="h-3 w-3 rounded-[3px]" style={swatch(v)} />;
