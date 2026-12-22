import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { StoreProvider, useStore, DATA_KEY } from "./store";
import * as M from "./model";

const wrapper = ({ children }: { children: ReactNode }) => <StoreProvider>{children}</StoreProvider>;
const open = async () => {
  const h = renderHook(() => useStore(), { wrapper });
  await waitFor(() => expect(h.result.current.ready).toBe(true));
  return h.result;
};
const saved = () => JSON.parse(localStorage.getItem(DATA_KEY)!) as M.AppData;

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("dua tab terbuka bersamaan", () => {
  it("tab yang ketinggalan tidak menimpa catatan tab lain", async () => {
    const a = await open();
    act(() => a.current.actions.addTask({ title: "Awal", slot: "morning" }));
    const b = await open();
    act(() => a.current.actions.addTask({ title: "Dari A", slot: "morning" }));
    act(() => b.current.actions.addTask({ title: "Dari B", slot: "morning" }));
    expect(saved().tasks.map((t) => t.title).sort()).toEqual(["Awal", "Dari A", "Dari B"]);
  });
  it("perubahan tab lain langsung tampil lewat peristiwa storage", async () => {
    const a = await open();
    act(() => a.current.actions.addTask({ title: "Awal", slot: "morning" }));
    const b = await open();
    act(() => a.current.actions.addTask({ title: "Baru", slot: "morning" }));
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: DATA_KEY, newValue: localStorage.getItem(DATA_KEY) })); });
    expect(b.current.data.tasks.map((t) => t.title)).toContain("Baru");
  });
  it("isi rusak dari tab lain diabaikan", async () => {
    const a = await open();
    act(() => a.current.actions.addTask({ title: "Aman", slot: "morning" }));
    localStorage.setItem(DATA_KEY, "{ rusak");
    act(() => a.current.actions.addTask({ title: "Lanjut", slot: "morning" }));
    expect(saved().tasks.map((t) => t.title).sort()).toEqual(["Aman", "Lanjut"]);
  });
});

describe("penyimpanan penuh", () => {
  it("memberi tahu, tidak macet, dan pulih saat bisa menyimpan lagi", async () => {
    const a = await open();
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("penuh", "QuotaExceededError"); });
    act(() => a.current.actions.addTask({ title: "Tetap tampil", slot: "morning" }));
    expect(a.current.data.tasks).toHaveLength(1);
    expect(a.current.saveFailed).toBe(true);
    spy.mockRestore();
    act(() => a.current.actions.addTask({ title: "Dua", slot: "morning" }));
    expect(a.current.saveFailed).toBe(false);
    expect(saved().tasks).toHaveLength(2);
  });
});

describe("urutan", () => {
  it("id baru terurut menurut waktu dibuat, jadi urutan bertahan setelah digabung", () => {
    const now = vi.spyOn(Date, "now");
    const ids = [1_790_000_000_000, 1_790_000_000_001, 1_800_000_000_000].map((t) => { now.mockReturnValue(t); return M.defaultCtx().uid(); });
    expect([...ids].sort((a, b) => a.localeCompare(b))).toEqual(ids);
    expect("ffffffff-0000-4000-8000-000000000000".localeCompare(ids[0])).toBeLessThan(0);
  });
});

describe("urungkan", () => {
  it("menghapus kebiasaan bisa dibatalkan lengkap dengan riwayatnya", async () => {
    const a = await open();
    act(() => a.current.actions.createHabit({ name: "Yoga", kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: null }));
    const id = a.current.data.habits[0].id;
    act(() => a.current.actions.logHabit(id, a.current.today, 1));
    act(() => a.current.actions.deleteHabit(id));
    expect(a.current.data.logs).toEqual([]);
    expect(a.current.undo?.label).toBe("Yoga dihapus");
    act(() => a.current.undo!.run());
    expect(a.current.data.habits.map((h) => h.name)).toEqual(["Yoga"]);
    expect(a.current.data.logs).toHaveLength(1);
    expect(a.current.data.tombstones).toEqual([]);
    expect(a.current.undo).toBeNull();
  });
});
