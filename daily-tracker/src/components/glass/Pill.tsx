import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean };

export function Pill({ active, className = "", ...rest }: Props) {
  return (
    <button
      {...rest}
      aria-pressed={active}
      className={`glass-pill ${active ? "is-active" : ""} ${className}`.trim()}
    />
  );
}
