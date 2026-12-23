import { BASE_PATH } from "@/lib/basePath";
import type { GoogleConfig } from "./google";

/**
 * Login Google tanpa server: seluruh halaman pindah ke Google lalu kembali ke /google/ membawa token satu jam.
 * Popup sengaja tidak dipakai karena sering diblokir di HP dan di aplikasi layar utama.
 */
const SCOPE = "https://www.googleapis.com/auth/drive.file"; // hanya berkas buatan aplikasi ini
const PENDING_KEY = "dt-google-login";
const RETRY_MS = 60_000;

export type Pending = { state: string; returnTo: string; quiet: boolean; at: number };

/** Kosong berarti pilihan Google Drive tidak ditampilkan. Bukan rahasia: nilainya memang terlihat di alamat login. */
export const googleClientId = () => process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export function loginUrl({ state, quiet, email }: { state: string; quiet: boolean; email?: string }): string {
  const q = new URLSearchParams({
    client_id: googleClientId(), response_type: "token", scope: SCOPE, state,
    redirect_uri: `${location.origin}${BASE_PATH}/google/`,
  });
  if (email) q.set("login_hint", email);
  if (quiet) q.set("prompt", "none");
  else if (!email) q.set("prompt", "select_account");
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export function readPending(): Pending | null {
  try { return JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null") as Pending | null; } catch { return null; }
}

/** Balasan hanya boleh dipakai sekali; waktunya disimpan untuk membatasi percobaan berikutnya. */
export function takePending(): Pending | null {
  const p = readPending();
  if (p) localStorage.setItem(PENDING_KEY, JSON.stringify({ ...p, state: "" }));
  return p;
}

export function goToGoogle(quiet: boolean, email?: string) {
  const p: Pending = { state: crypto.randomUUID(), returnTo: location.pathname + location.search, quiet, at: Date.now() };
  localStorage.setItem(PENDING_KEY, JSON.stringify(p));
  const url = loginUrl({ state: p.state, quiet, email });
  if (quiet) location.replace(url); else location.assign(url);
}

export function readReturn(hash: string, pending: Pending | null, now: number): { token: string; expiresAt: number } | { error: string } {
  const q = new URLSearchParams(hash.replace(/^#/, ""));
  if (!pending?.state || q.get("state") !== pending.state) return { error: "Login ini tidak dimulai dari aplikasi atau sudah kedaluwarsa. Coba masuk lagi." };
  if (q.get("error")) return { error: q.get("error") === "access_denied" ? "Login Google dibatalkan. Data di perangkat ini tetap aman." : "Google belum bisa memasukkanmu. Coba lagi." };
  const token = q.get("access_token");
  if (!token) return { error: "Google tidak mengirim izin masuk. Coba lagi." };
  if (!q.get("scope")?.split(" ").includes(SCOPE)) return { error: "Izin Google Drive belum dicentang. Masuk lagi dan centang izinnya." };
  return { token, expiresAt: now + Number(q.get("expires_in") ?? 3600) * 1000 };
}

/** Google benar-benar menolak permintaan ini. Balasan nyasar (mis. dari tab lain) tidak berarti login habis. */
export function refused(hash: string, pending: Pending | null): boolean {
  const q = new URLSearchParams(hash.replace(/^#/, ""));
  return !!pending?.state && q.get("state") === pending.state && !!q.get("error");
}

/** Browser bawaan aplikasi lain (Instagram, Facebook, LINE, ...): Google memblokir login di dalamnya. */
export const inAppBrowser = (ua: string) => /FBAN|FBAV|FB_IAB|Instagram|Line\/|musical_ly|Bytedance|; wv\)/.test(ua);

// Perpanjangan diam-diam memindahkan halaman sebentar, jadi hanya boleh saat pengguna belum mulai memakai layar.
let touched = false;
let resumed = false;
export const resetTouch = () => { touched = false; resumed = false; };
export function watchTouch(): () => void {
  const touch = () => { touched = true; };
  const back = () => { if (document.visibilityState !== "hidden") { touched = false; resumed = true; } };
  window.addEventListener("pointerdown", touch, true);
  window.addEventListener("keydown", touch, true);
  document.addEventListener("visibilitychange", back);
  return () => { window.removeEventListener("pointerdown", touch, true); window.removeEventListener("keydown", touch, true); document.removeEventListener("visibilitychange", back); };
}
/** Saat aplikasi dibuka lagi dari latar belakang, formulir yang setengah diisi masih ada di layar. */
const hasDraft = () => resumed && [...document.querySelectorAll<HTMLInputElement>("main input:not([type=radio],[type=checkbox]), main textarea")].some((el) => el.value !== "");

export function canRenewQuietly(cfg: GoogleConfig, now: number): boolean {
  if (cfg.needsLogin || touched || !navigator.onLine || hasDraft()) return false;
  const last = readPending();
  return !(last?.quiet && now - last.at < RETRY_MS); // jangan bolak-balik bila Google terus gagal
}

/** "leaving": halaman sedang berpindah ke Google. "login": pengguna perlu menekan tombol masuk. */
export async function renewQuietly(cfg: GoogleConfig): Promise<"leaving" | "login" | "offline"> {
  if (!navigator.onLine) return "offline";
  if (!canRenewQuietly(cfg, Date.now())) return "login";
  try {
    // "online" belum tentu ada internet; tanpa ini pengguna bisa terdampar di halaman galat browser
    await fetch("https://accounts.google.com/generate_204", { mode: "no-cors", cache: "no-store", signal: AbortSignal.timeout(4000) });
  } catch { return "offline"; }
  if (!canRenewQuietly(cfg, Date.now())) return "login";
  goToGoogle(true, cfg.email);
  return "leaving";
}
