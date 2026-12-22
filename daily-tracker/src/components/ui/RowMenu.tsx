"use client";
import { useRef, useState } from "react";
import { Icon } from "@/components/glass/Icon";
import { leave } from "@/lib/motion";
import { useDismiss } from "./useDismiss";

export type MenuItem = { label: string; onSelect: () => void; danger?: boolean };

export function RowMenu({ name, items }: { name: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => leave(panel.current, () => setOpen(false));
  const box = useDismiss<HTMLDivElement>(open, close);
  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" className="icon-btn" aria-label={`Menu ${name}`} aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}><Icon name="dots" size={19} /></button>
      {open && (
        <div ref={panel} className="menu">
          {items.map((i) => (
            <button key={i.label} type="button" className={i.danger ? "is-danger" : ""} onClick={() => { setOpen(false); i.onSelect(); }}>{i.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
