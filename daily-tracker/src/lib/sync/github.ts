import type { AppData } from "@/lib/data/model";
import { mergeWith, parseRemote, request, SyncError, type Snapshot } from "./remote";

export { SyncError };
export type SyncConfig = { token: string; repo: string; path: string; branch: string };

export function parseRepo(input: string): { owner: string; repo: string } | null {
  let s = input.trim().replace(/\.git$/, "").replace(/\/+$/, "");
  s = s.replace(/^https:\/\/github\.com\//, "");
  if (/^https?:\/\//.test(s)) return null;
  const parts = s.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { owner: parts[0], repo: parts[1] };
}

const utf8ToB64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
};
const b64ToUtf8 = (b64: string) => {
  const bin = atob(b64.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

type F = typeof fetch;
const API = "https://api.github.com";

function ctx(cfg: SyncConfig) {
  const r = parseRepo(cfg.repo);
  if (!r) throw new SyncError("notfound", "Format repo harus pemilik/nama, mis. dewi/data-tracker.");
  const path = cfg.path.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
  return { base: `${API}/repos/${r.owner}/${r.repo}`, file: `${API}/repos/${r.owner}/${r.repo}/contents/${path}` };
}

const call = (f: F, url: string, cfg: SyncConfig, init: RequestInit = {}) => request(f, "GitHub", url, cfg.token, {
  ...init,
  headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(init.headers as Record<string, string> | undefined) },
});

function fail(res: Response): never {
  if (res.status === 401 || res.status === 403) throw new SyncError("auth", "Token ditolak GitHub atau izinnya kurang (butuh Contents: read & write).");
  if (res.status === 404) throw new SyncError("notfound", "Repo tidak ditemukan atau token tidak punya akses.");
  if (res.status === 409 || res.status === 422) throw new SyncError("conflict", "Konflik versi di GitHub.");
  throw new SyncError("unknown", `GitHub membalas ${res.status}.`);
}

async function read(cfg: SyncConfig, f: F): Promise<Snapshot<string | null>> {
  const c = ctx(cfg);
  const url = `${c.file}${cfg.branch ? `?ref=${encodeURIComponent(cfg.branch)}` : ""}`;
  const res = await call(f, url, cfg, { headers: { Accept: "application/vnd.github.object+json" } });
  if (res.status === 404) {
    const repo = await call(f, c.base, cfg);
    if (!repo.ok) fail(repo); // repo missing / no access
    return { data: null, rev: null }; // repo fine, file not created yet
  }
  if (!res.ok) fail(res);
  const body = (await res.json()) as { content: string; sha: string; encoding?: string };
  if (body.encoding === "none") { // di atas 1 MB GitHub mengosongkan isi; ambil lewat format raw (sampai 100 MB)
    const raw = await call(f, url, cfg, { headers: { Accept: "application/vnd.github.raw+json" } });
    if (!raw.ok) fail(raw);
    return { data: parseRemote(await raw.text(), "GitHub"), rev: body.sha };
  }
  return { data: parseRemote(b64ToUtf8(body.content), "GitHub"), rev: body.sha };
}

async function write(cfg: SyncConfig, f: F, data: AppData, sha: string | null) {
  const res = await call(f, ctx(cfg).file, cfg, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Daily Tracker: sinkron ${new Date().toISOString()}`,
      content: utf8ToB64(JSON.stringify(data)),
      ...(sha ? { sha } : {}),
      ...(cfg.branch ? { branch: cfg.branch } : {}),
    }),
  });
  if (!res.ok) fail(res);
}

export function syncOnce(cfg: SyncConfig, local: AppData, f: F = fetch): Promise<AppData> {
  return mergeWith("GitHub", local, () => read(cfg, f), (data, sha) => write(cfg, f, data, sha));
}

export async function testConnection(cfg: SyncConfig, f: F = fetch): Promise<{ ok: true }> {
  await read(cfg, f);
  const repo = await call(f, ctx(cfg).base, cfg);
  if (!repo.ok) fail(repo);
  // jurnal dan catatan pribadi tidak boleh terkirim ke tempat yang bisa dibaca semua orang
  if (((await repo.json()) as { private?: boolean }).private === false) {
    throw new SyncError("public", "Repo ini publik, jadi datamu bisa dibaca semua orang. Pakai repo privat.");
  }
  return { ok: true };
}
