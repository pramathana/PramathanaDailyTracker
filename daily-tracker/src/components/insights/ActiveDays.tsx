import Link from "next/link";
import { dayNumber, longDate, monthYear } from "@/domain/dates";
import type { MonthCell } from "@/lib/data/selectors";

/** Kartu gelap berisi satu bulan: makin penuh lingkarannya, makin tinggi skor harinya. */
export function ActiveDays({ cells, today }: { cells: MonthCell[]; today: string }) {
  return (
    <section className="ink p-6">
      <div className="mb-4 flex items-baseline justify-between gap-3"><h2 className="card-title">Hari aktif</h2><span className="text-sm opacity-80">{monthYear(today)}</span></div>
      <div className="mb-2 grid grid-cols-7 text-center text-xs opacity-80" aria-hidden>{["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"].map((d) => <span key={d}>{d}</span>)}</div>
      <ul className="grid grid-cols-7 justify-items-center gap-y-1.5">
        {cells.map((c, i) => {
          if (!c.inMonth) return <li key={c.date} aria-hidden />;
          const strong = c.score !== null && c.score >= 50;
          return (
            <li key={c.date}>
              <Link href={`/today?tanggal=${c.date}`} aria-label={`${longDate(c.date)}: ${c.score === null ? "tidak ada data" : `${c.score}%`}`} data-today={c.date === today || undefined}
                style={{ animationDelay: `${i * 14}ms` }} className={`blip active-day ${strong ? "is-strong" : c.score !== null && c.score > 0 ? "is-some" : ""}`}>{dayNumber(c.date)}</Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm opacity-80">Terisi penuh: skor 50% ke atas. Bertepi: sebagian selesai.</p>
    </section>
  );
}
