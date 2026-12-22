export type Slot = "morning" | "afternoon" | "evening";

export const hourIn = (tz: string, at = new Date()) =>
  Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(at));

export function slotOf(hour: number): Slot {
  if (hour >= 4 && hour < 11) return "morning";
  if (hour >= 11 && hour < 18) return "afternoon";
  return "evening";
}

export const SLOTS: { v: Slot; label: string }[] = [
  { v: "morning", label: "Pagi" }, { v: "afternoon", label: "Siang" }, { v: "evening", label: "Malam" },
];

/** Satu kalimat yang menjelaskan arti skor hari ini. */
export function dayMessage(done: number, total: number, hour: number): string {
  const left = total - done;
  if (total === 0) return "Hari ini masih lapang. Pilih satu kebiasaan kecil untuk memulai.";
  if (left <= 0) return "Semua selesai. Sisanya milikmu, istirahatlah dengan tenang.";
  if (done === 0) return slotOf(hour) === "evening" ? "Belum terlambat. Selesaikan satu saja malam ini." : `Ada ${total} hal untuk hari ini. Mulai dari yang paling ringan.`;
  if (left === 1) return "Tinggal satu lagi, lalu semua batunya penuh.";
  return `Tinggal ${left} lagi. Kerjakan satu per satu.`;
}
