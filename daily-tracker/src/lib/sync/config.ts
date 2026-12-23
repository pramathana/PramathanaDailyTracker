import type { AppData } from "@/lib/data/model";
import { syncOnce as syncGitHub, type SyncConfig as GitHubConfig } from "./github";
import { syncGoogle, type GoogleConfig } from "./google";

const SYNC_KEY = "dt-sync";

/** Tempat data disimpan. Sambungan GitHub yang lama tersimpan tanpa `provider`, jadi bentuknya tidak diubah. */
export type SyncTarget = GitHubConfig | GoogleConfig;
export const isGoogle = (c: SyncTarget | null): c is GoogleConfig => c !== null && "provider" in c && c.provider === "google";

export function loadTarget(): SyncTarget | null {
  try {
    const v = JSON.parse(localStorage.getItem(SYNC_KEY) ?? "null") as SyncTarget | null;
    if (!v) return null;
    return isGoogle(v) || (v.token && v.repo) ? v : null;
  } catch { return null; }
}
export function saveTarget(c: SyncTarget | null) {
  if (c) localStorage.setItem(SYNC_KEY, JSON.stringify(c)); else localStorage.removeItem(SYNC_KEY);
}
export const syncWith = (c: SyncTarget, local: AppData) => (isGoogle(c) ? syncGoogle(c, local) : syncGitHub(c, local));
