import { parseRepo, syncOnce, testConnection, SyncError, type SyncConfig } from "./github";
import { emptyData, addTask, type AppData } from "@/lib/data/model";

const cfg: SyncConfig = { token: "tok", repo: "dewi/my-data", path: "daily-tracker/data.json", branch: "main" };

/** Minimal fake of the GitHub Contents API. */
function fakeGitHub(opts: { token?: string; repoExists?: boolean; bumpOnce?: boolean } = {}) {
  const store = { content: null as string | null, sha: 0, puts: 0, bumped: false };
  const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
  const fetchImpl = (async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const auth = (init?.headers as Record<string, string>)?.Authorization;
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
    if (auth !== `Bearer ${opts.token ?? "tok"}`) return json(401, { message: "Bad credentials" });
    if (/\/repos\/[^/]+\/[^/]+$/.test(url.split("?")[0])) return opts.repoExists === false ? json(404, {}) : json(200, { permissions: { push: true } });
    if (opts.repoExists === false) return json(404, {});
    if (method === "GET") {
      if (store.content === null) return json(404, { message: "Not Found" });
      return json(200, { content: b64(store.content).replace(/(.{60})/g, "$1\n"), sha: `s${store.sha}`, encoding: "base64" });
    }
    const body = JSON.parse(String(init!.body));
    if (opts.bumpOnce && !store.bumped && store.content !== null) { store.bumped = true; store.sha++; }
    if (store.content !== null && body.sha !== `s${store.sha}`) return json(409, { message: "sha mismatch" });
    store.content = Buffer.from(body.content, "base64").toString("utf8");
    store.sha++; store.puts++;
    return json(store.puts === 1 ? 201 : 200, { content: { sha: `s${store.sha}` } });
  }) as unknown as typeof fetch;
  return { store, fetchImpl };
}

const withTask = (d: AppData, title: string, id: string, now: number) =>
  addTask(d, { title, slot: "morning", date: "2026-12-16" }, { now, uid: () => id });
const base = () => emptyData("Asia/Jakarta", { now: 1, uid: (() => { let i = 0; return () => `a${++i}`; })() });

describe("parseRepo", () => {
  it.each([
    ["dewi/my-data", { owner: "dewi", repo: "my-data" }],
    ["https://github.com/dewi/my-data", { owner: "dewi", repo: "my-data" }],
    ["https://github.com/dewi/my-data.git", { owner: "dewi", repo: "my-data" }],
    [" dewi/my-data/ ", { owner: "dewi", repo: "my-data" }],
  ])("%s", (i, e) => expect(parseRepo(i)).toEqual(e));
  it.each(["", "dewi", "a/b/c/d", "https://gitlab.com/a/b"])("rejects %j", (i) => expect(parseRepo(i)).toBeNull());
});

describe("syncOnce", () => {
  it("creates the file on first sync", async () => {
    const gh = fakeGitHub();
    const local = withTask(base(), "Olahraga", "t1", 10);
    const merged = await syncOnce(cfg, local, gh.fetchImpl);
    expect(merged.tasks).toHaveLength(1);
    expect(gh.store.puts).toBe(1);
    expect(JSON.parse(gh.store.content!).tasks[0].title).toBe("Olahraga");
  });

  it("round-trips non-ASCII text", async () => {
    const gh = fakeGitHub();
    await syncOnce(cfg, withTask(base(), "Minum air 💧 — sehat", "t1", 10), gh.fetchImpl);
    const other = await syncOnce(cfg, base(), gh.fetchImpl);
    expect(other.tasks[0].title).toBe("Minum air 💧 — sehat");
  });

  it("merges two devices", async () => {
    const gh = fakeGitHub();
    await syncOnce(cfg, withTask(base(), "dari HP", "t1", 10), gh.fetchImpl);
    const laptop = await syncOnce(cfg, withTask(base(), "dari laptop", "t2", 11), gh.fetchImpl);
    expect(laptop.tasks.map((t) => t.id).sort()).toEqual(["t1", "t2"]);
    const phone = await syncOnce(cfg, withTask(base(), "dari HP", "t1", 10), gh.fetchImpl);
    expect(phone.tasks).toHaveLength(2);
  });

  it("does not write when nothing changed", async () => {
    const gh = fakeGitHub();
    const d = withTask(base(), "x", "t1", 10);
    await syncOnce(cfg, d, gh.fetchImpl);
    await syncOnce(cfg, d, gh.fetchImpl);
    expect(gh.store.puts).toBe(1);
  });

  it("retries after a 409 conflict and still succeeds", async () => {
    const gh = fakeGitHub({ bumpOnce: true });
    await syncOnce(cfg, withTask(base(), "a", "t1", 10), gh.fetchImpl);
    const merged = await syncOnce(cfg, withTask(base(), "b", "t2", 11), gh.fetchImpl);
    expect(merged.tasks).toHaveLength(2);
    expect(gh.store.puts).toBe(2);
  });

  it("bad token → SyncError(auth)", async () => {
    const gh = fakeGitHub({ token: "other" });
    await expect(syncOnce(cfg, base(), gh.fetchImpl)).rejects.toMatchObject({ code: "auth" });
  });

  it("missing repo → SyncError(notfound)", async () => {
    const gh = fakeGitHub({ repoExists: false });
    await expect(syncOnce(cfg, base(), gh.fetchImpl)).rejects.toMatchObject({ code: "notfound" });
  });

  it("corrupt remote file → SyncError(format) and never overwrites it", async () => {
    const gh = fakeGitHub();
    gh.store.content = "{ not json";
    await expect(syncOnce(cfg, base(), gh.fetchImpl)).rejects.toMatchObject({ code: "format" });
    expect(gh.store.content).toBe("{ not json");
    expect(gh.store.puts).toBe(0);
  });

  it("network failure → SyncError(network)", async () => {
    const f = (async () => { throw new TypeError("Failed to fetch"); }) as unknown as typeof fetch;
    await expect(syncOnce(cfg, base(), f)).rejects.toMatchObject({ code: "network" });
    expect(new SyncError("network", "x")).toBeInstanceOf(Error);
  });
});

describe("testConnection", () => {
  it("ok when repo is reachable, even if the file does not exist yet", async () => {
    await expect(testConnection(cfg, fakeGitHub().fetchImpl)).resolves.toEqual({ ok: true });
  });
  it("auth error with a wrong token", async () => {
    await expect(testConnection(cfg, fakeGitHub({ token: "z" }).fetchImpl)).rejects.toMatchObject({ code: "auth" });
  });
});
