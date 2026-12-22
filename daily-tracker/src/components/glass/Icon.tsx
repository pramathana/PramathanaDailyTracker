const PATHS = {
  home: "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4",
  repeat: "M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5",
  target: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 12h.01",
  wheel: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 3.5v17M4.6 7.8l14.8 8.4M19.4 7.8 4.6 16.2",
  chart: "M5 20v-7M12 20V5M19 20v-10",
  gear: "M4 7h9M18 7h2M4 17h2M11 17h9M15.5 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M8.5 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
  drop: "M12 3.5s6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0c0-4.4 6.5-11 6.5-11",
  book: "M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5M12 6.5v13",
  steps: "M13 4.5h.01M10 21l2-6-3-3 1-5 4 2 3 1M9 8l-3 2-.5 3M12 15l3 2 1 4",
  dumbbell: "M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10",
  moon: "M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 15-13 13M5 19c2-5 5-8 9-9.5",
  phoneOff: "M8 3.5h8a1 1 0 0 1 1 1V13M17 17v2.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7M4 4l16 16",
  coin: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M14.5 9.5C14 8.5 13 8.2 12 8.200c-1.5 0-2.5.7-2.5 1.9 0 2.6 5 1.2 5 3.9 0 1.2-1 1.9-2.5 1.9-1.2 0-2.2-.4-2.6-1.400M12 7v10",
  heart: "M12 20S4 15 4 9.300A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.300C20 15 12 20 12 20",
  shield: "M12 3.5 5 6v5.5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  star: "m12 4 2.4 5 5.6.7-4.1 3.8 1 5.5L12 16.3 7.1 19l1-5.5L4 9.7 9.6 9z",
  flame: "M12 3.5c.5 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5-.5-3 0-6 1.5-8.5",
  plus: "M12 5.5v13M5.5 12h13",
  minus: "M5.5 12h13",
  calendar: "M5 6.500h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.500a1 1 0 0 1 1-1M4 10.500h16M8.500 4v4M15.500 4v4",
  note: "M6 4h9l3.500 3.500V20H6zM9 11h6M9 15h6",
  dots: "M6 12h.01M12 12h.01M18 12h.01",
  pencil: "M4.5 19.5l1-4L15.600 5.400a2.100 2.100 0 0 1 3 3L8.500 18.500zM13.500 7.500l3 3",
  x: "M6.500 6.500l11 11M17.500 6.500l-11 11",
  up: "M12 19V5.500M6 11.500l6-6 6 6",
  down: "M12 5v13.500M6 12.500l6 6 6-6",
  left: "M14.500 5.500 8 12l6.500 6.500",
  right: "M9.500 5.500 16 12l-6.500 6.500",
  more: "M5 7.500h14M5 12h14M5 16.500h14",
  check: "m5.5 12.5 4.2 4.2 9-9.4",
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, fill = false }: { name: IconName; size?: number; fill?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={name === "dots" ? 2.8 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
      <path d={PATHS[name]} />
    </svg>
  );
}

const WORDS: [RegExp, IconName][] = [
  [/tanpa hp|scroll|layar|gawai|sosmed|medsos/i, "phoneOff"],
  [/tidur|bangun|istirahat/i, "moon"],
  [/\b(air|minum)\b/i, "drop"],
  [/baca|buku|belajar|kursus|bahasa|quran|qur'an|ngaji/i, "book"],
  [/jalan|langkah|lari|jogging/i, "steps"],
  [/olahraga|gym|yoga|push|angkat|workout|renang/i, "dumbbell"],
  [/meditasi|napas|doa|sholat|salat|jurnal|syukur|sayur|buah/i, "leaf"],
  [/uang|nabung|menabung|tabung|pengeluaran|belanja|investasi/i, "coin"],
  [/telepon|keluarga|ibu|ayah|orang tua|teman|pasangan/i, "heart"],
];
/** Ikon ditebak dari nama kebiasaan supaya tidak perlu kolom data baru. */
export function habitIcon(name: string, kind: "check" | "counter" | "without"): IconName {
  if (kind === "without") return "shield";
  return WORDS.find(([re]) => re.test(name))?.[1] ?? "star";
}
