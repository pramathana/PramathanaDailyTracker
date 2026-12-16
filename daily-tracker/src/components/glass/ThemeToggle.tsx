"use client";
import { useEffect, useState } from "react";
import { getTheme, setTheme, type Theme } from "@/lib/theme";
import { Pill } from "./Pill";

const OPTIONS: { v: Theme; label: string }[] = [
  { v: "light", label: "Terang" },
  { v: "dark", label: "Gelap" },
  { v: "auto", label: "Otomatis" },
];

export function ThemeToggle() {
  const [t, setT] = useState<Theme>("auto");
  useEffect(() => setT(getTheme()), []);
  return (
    <div role="group" aria-label="Tema" className="flex gap-1">
      {OPTIONS.map((o) => (
        <Pill
          key={o.v}
          active={t === o.v}
          onClick={() => {
            setTheme(o.v);
            setT(o.v);
          }}
        >
          {o.label}
        </Pill>
      ))}
    </div>
  );
}
