"use client";
import { useId, type ReactNode } from "react";
import { useGlide } from "@/components/motion/useGlide";

export type Option<T extends string | number> = { v: T; label: string; dot?: string; text?: ReactNode };
type Props<T extends string | number> = {
  label: string; options: Option<T>[]; value: T | null; onChange: (v: T) => void; className?: string;
  /** `bar` = sakelar dalam satu wadah, `chips` = pil lepas, `boxes` = kotak sama lebar. */
  kind: "bar" | "chips" | "boxes";
};

export function Choice<T extends string | number>({ label, options, value, onChange, kind, className = "" }: Props<T>) {
  const name = useId();
  const box = useGlide<HTMLDivElement>(value);
  const wrap = kind === "bar" ? "glass pillbar !rounded-full" : kind === "chips" ? "flex flex-wrap gap-2" : "flex gap-1.5";
  const item = kind === "bar" ? "pill" : kind === "chips" ? "pill chip" : "seg";
  return (
    <div ref={box} role="radiogroup" aria-label={label} className={`${wrap} ${className}`.trim()}>
      {options.map((o) => (
        <label key={o.v} className={item}>
          {value === o.v && <span className="hl" aria-hidden />}
          <input type="radio" name={name} className="sr-only" aria-label={o.label} checked={value === o.v} onChange={() => onChange(o.v)} />
          {o.dot && <span className="dot" style={{ background: o.dot }} aria-hidden />}
          <span aria-hidden>{o.text ?? o.label}</span>
        </label>
      ))}
    </div>
  );
}
