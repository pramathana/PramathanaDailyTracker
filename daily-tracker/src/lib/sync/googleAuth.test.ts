import { vi } from "vitest";
import { canRenewQuietly, inAppBrowser, refused, loginUrl, readReturn, resetTouch, watchTouch, type Pending } from "./googleAuth";

beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "id-1.apps.googleusercontent.com"); localStorage.clear(); document.body.innerHTML = ""; resetTouch(); });
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

const pending: Pending = { state: "s1", returnTo: "/today/", quiet: false, at: 0 };

describe("loginUrl", () => {
  it("hanya meminta izin berkas buatan aplikasi, dan pertama kali memilih akun", () => {
    const u = new URL(loginUrl({ state: "s1", quiet: false }));
    expect(u.origin + u.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(Object.fromEntries(u.searchParams)).toEqual({
      client_id: "id-1.apps.googleusercontent.com", response_type: "token", scope: "https://www.googleapis.com/auth/drive.file",
      redirect_uri: "http://localhost:3000/google/", state: "s1", prompt: "select_account",
    });
  });
  it("perpanjangan memakai akun yang sama; yang diam-diam tidak menampilkan layar apa pun", () => {
    const again = new URL(loginUrl({ state: "s", quiet: false, email: "a@b.c" })).searchParams;
    expect([again.get("login_hint"), again.get("prompt")]).toEqual(["a@b.c", null]);
    expect(new URL(loginUrl({ state: "s", quiet: true, email: "a@b.c" })).searchParams.get("prompt")).toBe("none");
  });
});

describe("readReturn", () => {
  const ok = "#state=s1&access_token=T&token_type=Bearer&expires_in=3599&scope=https://www.googleapis.com/auth/drive.file";
  it("mengambil token dan masa berlakunya", () => expect(readReturn(ok, pending, 1000)).toEqual({ token: "T", expiresAt: 1000 + 3599_000 }));
  it("menolak balasan yang bukan dari permintaan kita", () => {
    expect(readReturn(ok, { ...pending, state: "lain" }, 0)).toHaveProperty("error");
    expect(readReturn(ok, null, 0)).toHaveProperty("error");
    expect(readReturn("", pending, 0)).toHaveProperty("error");
  });
  it("izin Drive yang tidak dicentang dan pembatalan dijelaskan", () => {
    expect(readReturn("#state=s1&access_token=T&expires_in=3599&scope=openid", pending, 0)).toEqual({ error: expect.stringMatching(/izin/i) });
    expect(readReturn("#state=s1&error=access_denied", pending, 0)).toEqual({ error: expect.stringMatching(/dibatalkan/) });
  });
});

it("refused: hanya penolakan Google yang asli, bukan balasan nyasar dari tab lain", () => {
  expect(refused("#state=s1&error=interaction_required", pending)).toBe(true);
  expect(refused("#state=lain&error=interaction_required", pending)).toBe(false);
  expect(refused("#state=s1&access_token=T", { ...pending, state: "" })).toBe(false);
  expect(refused("", { ...pending, state: "" })).toBe(false);
});

it.each([
  ["Mozilla/5.0 (Linux; Android 14; Pixel; wv) AppleWebKit/537.36 Version/4.0 Chrome/120 Mobile Safari/537.36", true],
  ["Mozilla/5.0 (iPhone) AppleWebKit Mobile/15E148 [FBAN/FBIOS;FBAV/440.0]", true],
  ["Mozilla/5.0 (iPhone) AppleWebKit Safari Line/13.1.0", true],
  ["Mozilla/5.0 (Linux; Android 14; Pixel) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36", false],
  ["Mozilla/5.0 (iPhone) AppleWebKit Version/17.0 Mobile/15E148 Safari/604.1", false],
])("inAppBrowser %s", (ua, e) => expect(inAppBrowser(ua)).toBe(e));

describe("canRenewQuietly", () => {
  const cfg = { provider: "google" as const, token: "t", expiresAt: 0, email: "a@b.c" };
  it("boleh saat aplikasi baru dibuka dan belum disentuh", () => expect(canRenewQuietly(cfg, 1e9)).toBe(true));
  it("tidak setelah pengguna menyentuh layar", () => {
    const stop = watchTouch();
    window.dispatchEvent(new Event("pointerdown"));
    expect(canRenewQuietly(cfg, 1e9)).toBe(false);
    stop();
  });
  it("dibuka lagi dari latar belakang: boleh, kecuali ada tulisan setengah jadi di layar", () => {
    const stop = watchTouch();
    window.dispatchEvent(new Event("keydown"));
    document.dispatchEvent(new Event("visibilitychange"));
    expect(canRenewQuietly(cfg, 1e9)).toBe(true);
    document.body.innerHTML = '<main><input value="belum selesai"></main>';
    expect(canRenewQuietly(cfg, 1e9)).toBe(false);
    stop();
  });
  it("tidak bila perlu login sungguhan, sedang offline, atau baru saja dicoba", () => {
    expect(canRenewQuietly({ ...cfg, needsLogin: true }, 1e9)).toBe(false);
    localStorage.setItem("dt-google-login", JSON.stringify({ ...pending, quiet: true, at: 1e9 - 5000 }));
    expect(canRenewQuietly(cfg, 1e9)).toBe(false);
    localStorage.clear();
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    expect(canRenewQuietly(cfg, 1e9)).toBe(false);
  });
});
