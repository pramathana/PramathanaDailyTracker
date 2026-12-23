import { syncOnce, testConnection, type SyncConfig } from "./github";
import { addTask, emptyData } from "@/lib/data/model";

const cfg: SyncConfig = { token: "tok", repo: "dewi/my-data", path: "daily-tracker/data.json", branch: "main" };
const c = (id: string, now: number) => ({ now, uid: () => id });

it("file di atas 1 MB (isi kosong, encoding none) dibaca lewat format raw dan tetap tergabung", async () => {
  const base = emptyData("Asia/Jakarta", { now: 1, uid: (() => { let i = 0; return () => `a${++i}`; })() });
  const remote = addTask(base, { title: "Jauh ☕", slot: "morning", date: "2026-12-16" }, c("r", 2));
  const local = addTask(base, { title: "Lokal", slot: "morning", date: "2026-12-16" }, c("l", 3));
  let put = "";
  const f = (async (_url: string, init?: RequestInit) => {
    if (init?.method === "PUT") { put = Buffer.from(JSON.parse(String(init.body)).content, "base64").toString("utf8"); return new Response("{}", { status: 200 }); }
    const accept = (init!.headers as Record<string, string>).Accept;
    if (accept.includes("raw")) return new Response(JSON.stringify(remote), { status: 200 });
    return new Response(JSON.stringify({ content: "", encoding: "none", size: 1_500_000, sha: "s1" }), { status: 200 });
  }) as unknown as typeof fetch;
  const merged = await syncOnce(cfg, local, f);
  expect(merged.tasks.map((t) => t.title).sort()).toEqual(["Jauh ☕", "Lokal"]);
  expect(put).toContain("Jauh ☕");
  expect(put).not.toContain("\n"); // ringkas, supaya file tumbuh lebih lambat
});

it("repo publik ditolak sebelum ada data yang dikirim; repo privat diterima", async () => {
  const calls: string[] = [];
  const f = (isPrivate: boolean) => (async (url: string, init?: RequestInit) => {
    calls.push(init?.method ?? "GET");
    return url.includes("/contents/") ? new Response("{}", { status: 404 }) : new Response(JSON.stringify({ private: isPrivate }), { status: 200 });
  }) as unknown as typeof fetch;
  await expect(testConnection(cfg, f(false))).rejects.toThrow(/publik/);
  await expect(testConnection(cfg, f(true))).resolves.toEqual({ ok: true });
  expect(calls).not.toContain("PUT");
});
