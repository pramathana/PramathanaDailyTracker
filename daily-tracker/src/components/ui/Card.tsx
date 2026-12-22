import type { ReactNode } from "react";
import { Icon } from "@/components/glass/Icon";

export function CardHead({ title, count, children }: { title: ReactNode; count?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-3 flex min-h-10 items-center gap-3">
      <h2 className="card-title min-w-0 flex-1">{title}</h2>
      {count !== undefined && <span className="muted text-sm tabular-nums">{count}</span>}
      {children}
    </div>
  );
}

/** Tombol tambah hitam bulat di pojok kartu; berputar menjadi silang saat formulirnya terbuka. */
export function AddButton({ label, open = false, onClick }: { label: string; open?: boolean; onClick: () => void }) {
  return (
    <button type="button" className="round-btn primary" aria-label={open ? "Tutup formulir" : label} aria-expanded={open} onClick={onClick}>
      <span className={`grid transition-transform ${open ? "rotate-45" : ""}`}><Icon name="plus" size={19} /></span>
    </button>
  );
}

export function Tile({ label, value }: { label: string; value: ReactNode }) {
  return <div className="inset px-4 py-3"><dt className="muted text-sm">{label}</dt><dd className="mt-0.5 truncate text-lg font-semibold tabular-nums">{value}</dd></div>;
}

export type Segment = { id: string; label: string; value: number; color: string; note?: string };
/** Bar bersegmen dengan legenda. `max` lebih besar dari jumlah segmen: sisanya diarsir. */
export function SegmentBar({ segments, max, rest }: { segments: Segment[]; max: number; rest?: string }) {
  const shown = segments.filter((s) => s.value > 0);
  const sum = shown.reduce((n, s) => n + s.value, 0);
  return (
    <div>
      <div className="draw flex h-9 gap-0.5 overflow-hidden rounded-xl" aria-hidden>
        {shown.map((s) => <span key={s.id} className="transition-[flex-grow] duration-500" style={{ flexGrow: s.value, background: s.color }} />)}
        {max > sum && <span className="rest" style={{ flexGrow: max - sum }} />}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
        {shown.map((s) => (
          <li key={s.id} className="flex min-w-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} aria-hidden />
            <span className="truncate">{s.label}</span><span className="font-semibold tabular-nums">{s.note ?? s.value}</span>
          </li>
        ))}
        {rest && max > sum && <li className="muted">{rest}</li>}
      </ul>
    </div>
  );
}
