export type Starter = {
  name: string;
  why: string;
  kind: "check" | "counter" | "without";
  target: number;
  cadence: "daily" | "weekly";
  perWeek: number;
  /** Nama area bawaan; dipakai hanya bila area itu masih ada. */
  area: string;
};

const daily = { kind: "check", target: 1, cadence: "daily", perWeek: 7 } as const;

/** Kebiasaan baik siap pakai. Tidak pernah ditambahkan otomatis: pengguna yang memilih. */
export const HABIT_STARTERS: Starter[] = [
  { name: "Minum air putih", why: "8 gelas sehari", ...daily, kind: "counter", target: 8, area: "Kesehatan" },
  { name: "Jalan kaki 20 menit", why: "Gerak ringan tiap hari", ...daily, area: "Kesehatan" },
  { name: "Baca buku", why: "10 halaman sehari", ...daily, kind: "counter", target: 10, area: "Pikiran" },
  { name: "Tidur sebelum jam 11", why: "Bangun lebih segar", ...daily, area: "Kesehatan" },
  { name: "Meditasi 5 menit", why: "Jeda untuk pikiran", ...daily, area: "Pikiran" },
  { name: "Olahraga", why: "3 kali sepekan", ...daily, cadence: "weekly", perWeek: 3, area: "Kesehatan" },
  { name: "Tanpa HP sebelum tidur", why: "30 menit terakhir", ...daily, area: "Pikiran" },
  { name: "Catat pengeluaran", why: "2 menit tiap malam", ...daily, area: "Keuangan" },
  { name: "Telepon keluarga", why: "Sekali sepekan", ...daily, cadence: "weekly", perWeek: 1, area: "Keluarga" },
  { name: "Tanpa minuman manis", why: "Hitung hari bertahan", ...daily, kind: "without", area: "Kesehatan" },
];

export function availableStarters(existing: string[]): Starter[] {
  const used = new Set(existing.map((n) => n.trim().toLowerCase()));
  return HABIT_STARTERS.filter((s) => !used.has(s.name.toLowerCase()));
}

/** Isian untuk createHabit; area dicocokkan lewat nama karena id-nya acak. */
export function starterToHabit(s: Starter, areas: { id: string; name: string }[]) {
  return {
    name: s.name, kind: s.kind, target: s.target, cadence: s.cadence, perWeek: s.perWeek,
    areaId: areas.find((a) => a.name === s.area)?.id ?? null,
  };
}
