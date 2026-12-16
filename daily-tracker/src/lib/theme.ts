export type Theme = "light" | "dark" | "auto";
const KEY = "dt-theme";

export function getTheme(): Theme {
  if (typeof localStorage === "undefined") return "auto";
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" || v === "auto" ? v : "auto";
}

function resolve(t: Theme): "light" | "dark" {
  if (t !== "auto") return t;
  const dark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return dark ? "dark" : "light";
}

export function setTheme(t: Theme): void {
  localStorage.setItem(KEY, t);
  document.documentElement.dataset.theme = resolve(t);
}

export function setPerfMode(lite: boolean): void {
  if (lite) document.documentElement.dataset.perf = "lite";
  else delete document.documentElement.dataset.perf;
}
