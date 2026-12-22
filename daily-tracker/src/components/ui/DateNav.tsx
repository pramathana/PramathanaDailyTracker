import { Icon } from "@/components/glass/Icon";

type Props = {
  label: string; prev: string; next: string; onPrev: () => void; onNext: () => void; large?: boolean;
  /** Tombol kembali; hanya muncul bila diberikan. */
  back?: { label: string; onClick: () => void };
};

export function DateNav({ label, prev, next, onPrev, onNext, back, large = false }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button type="button" className="round-btn" aria-label={prev} onClick={onPrev}><Icon name="left" size={18} /></button>
      {large ? <h1 className="page-title" aria-live="polite">{label}</h1> : <p className="font-medium tabular-nums" aria-live="polite">{label}</p>}
      <button type="button" className="round-btn" aria-label={next} onClick={onNext}><Icon name="right" size={18} /></button>
      {back && <button type="button" className="btn-plain" onClick={back.onClick}>{back.label}</button>}
    </div>
  );
}
