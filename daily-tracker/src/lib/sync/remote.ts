import { mergeData } from "@/lib/data/merge";
import { parseAppData, type AppData } from "@/lib/data/model";

export type SyncErrorCode = "auth" | "notfound" | "network" | "conflict" | "format" | "public" | "full" | "unknown";

export class SyncError extends Error {
  constructor(public code: SyncErrorCode, message: string) {
    super(message);
    this.name = "SyncError";
  }
}

export type Place = "GitHub" | "Google Drive";

export async function request(f: typeof fetch, place: Place, url: string, token: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await f(url, { ...init, cache: "no-store", headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${token}` } });
  } catch {
    throw new SyncError("network", `Tidak bisa terhubung ke ${place}. Periksa koneksi internet.`);
  }
}

export function parseRemote(text: string, place: Place): AppData {
  try {
    return parseAppData(text);
  } catch (e) {
    const notJson = e instanceof Error && e.message.startsWith("Bukan");
    throw new SyncError("format", notJson
      ? `File data di ${place} rusak (bukan JSON). Perbaiki manual; aplikasi tidak menimpanya.`
      : `Format file data di ${place} tidak dikenali.`);
  }
}

/** `rev` menandai versi yang dibaca. `write` harus melempar "conflict" bila versi itu sudah berubah. */
export type Snapshot<R> = { data: AppData | null; twins?: AppData[]; rev: R };

/** Read remote → merge with local → write if changed. Retries on version conflicts. Returns the merged data. */
export async function mergeWith<R>(place: Place, local: AppData, read: () => Promise<Snapshot<R>>, write: (data: AppData, rev: R) => Promise<void>): Promise<AppData> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: remote, twins = [], rev } = await read();
    const merged = remote ? [remote, ...twins].reduce(mergeData, local) : local;
    if (remote && JSON.stringify(mergeData(remote, remote)) === JSON.stringify(merged)) return merged;
    try {
      await write(merged, rev);
      return merged;
    } catch (e) {
      if (e instanceof SyncError && e.code === "conflict" && attempt < 3) continue;
      throw e;
    }
  }
  throw new SyncError("conflict", `Konflik versi berulang di ${place}. Coba lagi.`);
}
