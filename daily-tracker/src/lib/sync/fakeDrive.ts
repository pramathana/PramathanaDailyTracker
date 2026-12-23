/** Tiruan Drive API v3 seukuran yang dipakai google.ts. Dipakai unit test dan e2e, tidak ikut ke aplikasi. */
export type FakeFile = { id: string; content: string; rev: number; trashed: boolean; name: string; appProperties: Record<string, string> };
type Req = { method: string; url: string; auth: string | null; body: string | null };
type Res = { status: number; body: string };

export class FakeDrive {
  files: FakeFile[] = [];
  creates = 0;
  updates = 0;
  tokens = new Set(["tok"]);
  email = "dewi@gmail.com";
  /** Balasan paksa, mis. Drive penuh. */
  deny: ((r: Req) => Res | null) | null = null;
  /** Dipanggil tepat sebelum perangkat ini memeriksa revisi untuk menulis. */
  beforeWriteCheck: (() => void) | null = null;
  private metaReads = 0;

  add(content: string, over: Partial<FakeFile> = {}): FakeFile {
    const f = { id: `f${this.files.length + 1}`, content, rev: 1, trashed: false, name: "x", appProperties: { dailyTracker: "data" }, ...over };
    this.files.push(f);
    return f;
  }

  handle(r: Req): Res {
    const json = (status: number, body: unknown): Res => ({ status, body: JSON.stringify(body) });
    if (!r.auth || !this.tokens.has(r.auth.replace("Bearer ", ""))) return json(401, { error: { code: 401 } });
    const forced = this.deny?.(r);
    if (forced) return forced;
    const u = new URL(r.url);
    const id = /\/files\/([^/?]+)$/.exec(u.pathname)?.[1];
    if (u.pathname.endsWith("/about")) return json(200, { user: { emailAddress: this.email } });
    if (r.method === "GET" && !id) {
      if (!u.searchParams.get("q")?.includes("trashed = false")) throw new Error("daftar harus melewati berkas di Sampah");
      return json(200, { files: this.files.filter((f) => !f.trashed).map((f) => ({ id: f.id })) });
    }
    if (r.method === "POST") {
      const boundary = /^--(\S+)/.exec(r.body ?? "")![1];
      const [meta, content] = r.body!.split(`--${boundary}`).slice(1, 3).map((p) => p.slice(p.indexOf("\r\n\r\n") + 4, -2));
      this.creates++;
      return json(200, { id: this.add(content, JSON.parse(meta)).id });
    }
    const f = this.files.find((x) => x.id === id);
    if (!f) return json(404, { error: { code: 404 } });
    if (r.method === "PATCH") { f.content = r.body!; f.rev++; this.updates++; return json(200, { id: f.id }); }
    if (u.searchParams.get("alt") === "media") return { status: 200, body: f.content };
    if (++this.metaReads % 2 === 0) { this.beforeWriteCheck?.(); this.beforeWriteCheck = null; }
    return json(200, { headRevisionId: `r${f.rev}` });
  }

  fetch = (async (url: string, init?: RequestInit) => {
    const res = this.handle({ method: init?.method ?? "GET", url: String(url), auth: (init?.headers as Record<string, string>)?.Authorization ?? null, body: (init?.body as string) ?? null });
    return new Response(res.body, { status: res.status });
  }) as unknown as typeof fetch;
}
