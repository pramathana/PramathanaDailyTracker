import type { AppData } from "@/lib/data/model";
import { mergeWith, parseRemote, request, SyncError, type Snapshot } from "./remote";

export type GoogleConfig = {
  provider: "google"; token: string; expiresAt: number; email?: string;
  /** Google menolak perpanjangan diam-diam: pengguna harus menekan tombol masuk. */
  needsLogin?: boolean;
};

const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
const NAME = "Daily Tracker - jangan dihapus.json";
// penanda pribadi aplikasi: berkas tetap ditemukan walau diganti nama atau dipindah ke folder lain
const TAG = { dailyTracker: "data" };
const QUERY = "appProperties has { key='dailyTracker' and value='data' } and trashed = false";

type F = typeof fetch;
type Rev = { id: string; rev: string } | null;

async function call(f: F, token: string, url: string, init?: RequestInit): Promise<Response> {
  const res = await request(f, "Google Drive", url, token, init);
  if (res.ok) return res;
  if (res.status === 401) throw new SyncError("auth", "Login Google perlu diperbarui.");
  if (res.status === 404) throw new SyncError("conflict", "Berkas data di Google Drive baru saja berubah. Coba lagi.");
  if (res.status === 403) {
    const reason = ((await res.json().catch(() => null)) as { error?: { errors?: { reason?: string }[] } } | null)?.error?.errors?.[0]?.reason ?? "";
    if (reason === "storageQuotaExceeded") throw new SyncError("full", "Google Drive-mu penuh. Kosongkan sedikit ruang, lalu sinkronkan lagi.");
    if (reason === "insufficientPermissions") throw new SyncError("auth", "Izin Google Drive belum diberikan. Masuk lagi dan setujui izinnya.");
    if (reason === "accessNotConfigured") throw new SyncError("unknown", "Drive API belum diaktifkan oleh pemilik situs.");
    if (/ratelimit/i.test(reason)) throw new SyncError("unknown", "Google Drive sedang sibuk. Coba lagi sebentar lagi.");
  }
  throw new SyncError("unknown", `Google Drive membalas ${res.status}.`);
}

const revision = async (f: F, token: string, id: string) =>
  ((await (await call(f, token, `${API}/files/${id}?fields=headRevisionId`)).json()) as { headRevisionId: string }).headRevisionId;

async function read(f: F, token: string): Promise<Snapshot<Rev>> {
  const q = new URLSearchParams({ q: QUERY, orderBy: "createdTime", fields: "files(id)", spaces: "drive" });
  const { files } = (await (await call(f, token, `${API}/files?${q}`)).json()) as { files: { id: string }[] };
  if (!files.length) return { data: null, rev: null };
  const rev = await revision(f, token, files[0].id); // sebelum isinya, supaya perubahan di sela-sela ketahuan saat menulis
  // dua perangkat yang tersambung bersamaan bisa membuat berkas kembar: semuanya dibaca, yang tertua yang ditulis
  const [data, ...twins] = await Promise.all(files.map(async ({ id }) =>
    parseRemote(await (await call(f, token, `${API}/files/${id}?alt=media`)).text(), "Google Drive")));
  return { data, twins, rev: { id: files[0].id, rev } };
}

async function write(f: F, token: string, data: AppData, at: Rev) {
  const body = JSON.stringify(data);
  if (!at) {
    const cut = `dt${crypto.randomUUID()}`;
    const part = (text: string) => `--${cut}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${text}\r\n`;
    await call(f, token, `${UPLOAD}/files?uploadType=multipart&fields=id`, {
      method: "POST",
      headers: { "Content-Type": `multipart/related; boundary=${cut}` },
      body: `${part(JSON.stringify({ name: NAME, mimeType: "application/json", appProperties: TAG }))}${part(body)}--${cut}--`,
    });
    return;
  }
  // Drive v3 tidak punya "tulis hanya bila versinya sama". Sisa celahnya sesaat saja, dan perangkat yang
  // tertimpa mengirim lagi datanya pada sinkron berikutnya karena datanya tetap ada di perangkat itu.
  if ((await revision(f, token, at.id)) !== at.rev) throw new SyncError("conflict", "Konflik versi di Google Drive.");
  await call(f, token, `${UPLOAD}/files/${at.id}?uploadType=media&fields=id`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body });
}

export function syncGoogle(cfg: GoogleConfig, local: AppData, f: F = fetch): Promise<AppData> {
  return mergeWith("Google Drive", local, () => read(f, cfg.token), (data, at) => write(f, cfg.token, data, at));
}

export async function fetchEmail(token: string, f: F = fetch): Promise<string | undefined> {
  const res = await call(f, token, `${API}/about?fields=user(emailAddress)`);
  return ((await res.json()) as { user?: { emailAddress?: string } }).user?.emailAddress;
}
