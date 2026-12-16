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

export function toEpochDay(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY);
}

export function fromEpochDay(n: number): string {
  return new Date(n * DAY).toISOString().slice(0, 10);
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
