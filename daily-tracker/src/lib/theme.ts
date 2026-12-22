export type Theme = "light" | "dark" | "auto";
const KEY = "dt-theme";

export function getTheme(): Theme {
  if (typeof localStorage === "undefined") return "auto";
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" || v === "auto" ? v : "auto";
}

export function resolveTheme(t: Theme): "light" | "dark" {
  if (t !== "auto") return t;
  const dark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return dark ? "dark" : "light";
}

export function setTheme(t: Theme): void {
  localStorage.setItem(KEY, t);
  document.documentElement.dataset.theme = resolveTheme(t);
}

export type Perf = "auto" | "lite" | "full";
const PERF_KEY = "dt-perf";

export function getPerf(): Perf {
  if (typeof localStorage === "undefined") return "auto";
  const v = localStorage.getItem(PERF_KEY);
  return v === "lite" || v === "full" || v === "auto" ? v : "auto";
}

/** auto: mode ringan untuk perangkat lemah (<=4 inti), dipasang awal oleh skrip di layout. */
export function setPerf(p: Perf): void {
  localStorage.setItem(PERF_KEY, p);
  const lite = p === "lite" || (p === "auto" && (navigator.hardwareConcurrency ?? 8) <= 4);
  if (lite) document.documentElement.dataset.perf = "lite";
  else delete document.documentElement.dataset.perf;
}
