import { vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { StoreProvider, useStore, DATA_KEY } from "./store";
import { FakeDrive } from "@/lib/sync/fakeDrive";

const wrapper = ({ children }: { children: ReactNode }) => <StoreProvider>{children}</StoreProvider>;

beforeEach(() => localStorage.clear());

describe("store", () => {
  it("starts with default areas and becomes ready", async () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.data.areas).toHaveLength(6);
    expect(result.current.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("persists changes to localStorage and restores them on next mount", async () => {
    const a = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(a.result.current.ready).toBe(true));
    act(() => a.result.current.actions.addTask({ title: "Olahraga", slot: "morning" }));
    expect(a.result.current.data.tasks).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem(DATA_KEY)!).tasks[0].title).toBe("Olahraga");
    a.unmount();
    const b = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(b.result.current.ready).toBe(true));
    expect(b.result.current.data.tasks[0].title).toBe("Olahraga");
  });

  it("task is stamped with today's date in the profile timezone", async () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    act(() => result.current.actions.addTask({ title: "x", slot: "evening" }));
    expect(result.current.data.tasks[0].date).toBe(result.current.today);
  });

  it("corrupted localStorage falls back to empty data without crashing and keeps a backup", async () => {
    localStorage.setItem(DATA_KEY, "{ broken");
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.data.tasks).toEqual([]);
    expect(localStorage.getItem(DATA_KEY + ".corrupt")).toBe("{ broken");
  });

  it("import merges into current data; invalid file throws and changes nothing", async () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    act(() => result.current.actions.addTask({ title: "lokal", slot: "morning" }));
    const snapshot = JSON.stringify(result.current.data);
    expect(() => act(() => result.current.importJson("bukan json"))).toThrow();
    expect(JSON.stringify(result.current.data)).toBe(snapshot);

    const other = { ...result.current.data, tasks: [{ ...result.current.data.tasks[0], id: "x9", title: "impor", updatedAt: 5 }] };
    act(() => result.current.importJson(JSON.stringify(other)));
    expect(result.current.data.tasks.map((t) => t.title).sort()).toEqual(["impor", "lokal"]);
  });

  it("resetAll wipes tasks but keeps the six areas", async () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    act(() => result.current.actions.addTask({ title: "x", slot: "morning" }));
    act(() => result.current.resetAll());
    expect(result.current.data.tasks).toEqual([]);
    expect(result.current.data.areas).toHaveLength(6);
  });

  it("sync config is stored separately from the data file (token never inside data)", async () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    act(() => result.current.actions.addTask({ title: "x", slot: "morning" }));
    act(() => result.current.sync.setConfig({ token: "ghp_SECRET", repo: "a/b", path: "daily-tracker/data.json", branch: "main" }));
    expect(localStorage.getItem(DATA_KEY)).not.toContain("ghp_SECRET");
    expect(localStorage.getItem("dt-sync")).toContain("ghp_SECRET");
  });
});

describe("store import after wipe", () => {
  it("restoring a backup after 'Hapus semua data' brings the items back", async () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    act(() => result.current.actions.addTask({ title: "Cadangan", slot: "morning" }));
    const backup = result.current.exportJson();
    act(() => result.current.resetAll());
    expect(result.current.data.tasks).toEqual([]);
    act(() => result.current.importJson(backup));
    expect(result.current.data.tasks.map((t) => t.title)).toEqual(["Cadangan"]);
  });
});

describe("store sinkron Google", () => {
  const cfg = { provider: "google" as const, token: "tok", expiresAt: Date.now() + 3_600_000, email: "a@b.c" };
  const start = async (c: object) => {
    localStorage.setItem("dt-sync", JSON.stringify(c));
    const { result } = renderHook(() => useStore(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    return result;
  };
  afterEach(() => vi.unstubAllGlobals());

  it("mengirim data ke Drive", async () => {
    const d = new FakeDrive();
    vi.stubGlobal("fetch", d.fetch);
    const result = await start(cfg);
    await waitFor(() => expect(result.current.sync.status.state).toBe("ok"));
    expect(d.files).toHaveLength(1);
  });

  it("login habis dan tidak bisa diperpanjang: diberi tahu, tidak ada data yang dikirim, data tetap ada", async () => {
    const d = new FakeDrive();
    vi.stubGlobal("fetch", d.fetch);
    const result = await start({ ...cfg, expiresAt: 0, needsLogin: true });
    act(() => result.current.actions.addTask({ title: "Aman", slot: "morning" }));
    await waitFor(() => expect(result.current.sync.status.needsLogin).toBe(true));
    expect(d.files).toHaveLength(0);
    expect(result.current.data.tasks).toHaveLength(1);
  });

  it("token yang ditolak Google tidak dipakai lagi", async () => {
    vi.stubGlobal("fetch", new FakeDrive().fetch);
    const result = await start({ ...cfg, token: "dicabut" });
    await waitFor(() => expect(result.current.sync.status.needsLogin).toBe(true));
    expect(JSON.parse(localStorage.getItem("dt-sync")!)).toMatchObject({ provider: "google", expiresAt: 0, email: "a@b.c" });
  });

  it("sambungan GitHub yang sudah ada tetap dikenali", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));
    const result = await start({ token: "t", repo: "a/b", path: "p", branch: "main" });
    expect(result.current.sync.config).toMatchObject({ repo: "a/b" });
    await waitFor(() => expect(result.current.sync.status.state).toBe("error"));
    expect(result.current.sync.status.needsLogin).toBeFalsy();
    expect(result.current.sync.status.blocked).toBe(true); // token kedaluwarsa tidak pulih sendiri
  });

  it("gangguan internet tidak dianggap butuh tindakan", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("x"); }));
    const result = await start(cfg);
    await waitFor(() => expect(result.current.sync.status.state).toBe("error"));
    expect(result.current.sync.status.blocked).toBe(false);
  });
});
