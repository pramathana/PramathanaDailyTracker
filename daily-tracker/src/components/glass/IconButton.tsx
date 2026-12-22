import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string };

/** Tombol ikon polos 40px. `label` wajib karena tidak ada teks yang terlihat. */
export function IconButton({ icon, label, className = "", type = "button", ...rest }: Props) {
  return <button type={type} aria-label={label} title={label} className={`icon-btn ${className}`.trim()} {...rest}><Icon name={icon} size={19} /></button>;
}
