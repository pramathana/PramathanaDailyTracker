/** 'YYYY-MM-DD' for the instant `d` as seen in IANA timezone `tz`. */
export function localDateKey(d: Date, tz: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

const DAY = 86_400_000;

// Rangkaian bertahun-tahun memanggil konversi ini puluhan ribu kali untuk tanggal yang itu-itu saja.
const epochOf = new Map<string, number>(), keyOf = new Map<number, string>();

export function toEpochDay(key: string): number {
  let n = epochOf.get(key);
  if (n === undefined) {
    const [y, m, d] = key.split("-").map(Number);
    epochOf.set(key, (n = Math.round(Date.UTC(y, m - 1, d) / DAY)));
  }
  return n;
}

export function fromEpochDay(n: number): string {
  let key = keyOf.get(n);
  if (key === undefined) keyOf.set(n, (key = new Date(n * DAY).toISOString().slice(0, 10)));
  return key;
}

export function addDays(key: string, n: number): string {
  return fromEpochDay(toEpochDay(key) + n);
}

/** Epoch-day of the Monday starting the week that contains `key`. */
export function weekStart(key: string): number {
  const e = toEpochDay(key);
  const dow = (e + 3) % 7; // 1970-01-01 was Thursday → Monday = 0
  return e - dow;
}

const formatter = (o: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("id-ID", { ...o, timeZone: "UTC" });
  return (key: string) => f.format(new Date(toEpochDay(key) * DAY));
};
export const longDate = formatter({ dateStyle: "full" }); // Selasa, 22 Desember 2026
export const shortDate = formatter({ day: "numeric", month: "short" }); // 22 Des
export const monthName = formatter({ month: "short" });
export const weekday = formatter({ weekday: "long" });
export const weekdayShort = formatter({ weekday: "short" });

export const monthYear = formatter({ month: "long", year: "numeric" }); // Desember 2026
export const dayNumber = (key: string) => String(Number(key.slice(8)));
/** "06:15" menjadi "06.15", cara menulis jam di Indonesia. */
export const clock = (time: string) => time.replace(":", ".");
/** "21 – 27 Des", atau "28 Des – 3 Jan" bila berganti bulan. */
export function rangeLabel(from: string, to: string): string {
  return from.slice(0, 7) === to.slice(0, 7) ? `${dayNumber(from)} – ${shortDate(to)}` : `${shortDate(from)} – ${shortDate(to)}`;
}

/** "Hari ini", "Kemarin", "Besok", atau nama harinya. */
export function relativeDay(key: string, today: string): string {
  const diff = toEpochDay(key) - toEpochDay(today);
  return diff === 0 ? "Hari ini" : diff === -1 ? "Kemarin" : diff === 1 ? "Besok" : weekday(key);
}
