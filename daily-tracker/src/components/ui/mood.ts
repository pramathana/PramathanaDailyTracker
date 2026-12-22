export const MOODS = [
  { v: 1, label: "Berat" }, { v: 2, label: "Kurang" }, { v: 3, label: "Biasa" }, { v: 4, label: "Baik" }, { v: 5, label: "Hebat" },
];
export const moodLabel = (v: number | null) => MOODS.find((m) => m.v === v)?.label ?? null;

/** Energi disimpan 0-100 (data lama memakai geseran), ditampilkan sebagai 1-5. */
export const energyLevel = (v: number | null) => (v === null ? null : Math.min(5, Math.max(1, Math.round(v / 20))));
export const LEVELS = [1, 2, 3, 4, 5];
