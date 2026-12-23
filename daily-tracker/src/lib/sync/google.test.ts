import { syncGoogle, fetchEmail, type GoogleConfig } from "./google";
import { FakeDrive } from "./fakeDrive";
import { addTask, emptyData, type AppData } from "@/lib/data/model";

const cfg: GoogleConfig = { provider: "google", token: "tok", expiresAt: Date.now() + 3_600_000 };
const base = () => emptyData("Asia/Jakarta", { now: 1, uid: (() => { let i = 0; return () => `a${++i}`; })() });
const withTask = (d: AppData, title: string, id: string, now: number) => addTask(d, { title, slot: "morning", date: "2026-12-16" }, { now, uid: () => id });
const titles = (d: AppData) => d.tasks.map((t) => t.title).sort();
const inDrive = (f: { content: string }) => titles(JSON.parse(f.content));

describe("syncGoogle", () => {
  it("sinkron pertama membuat satu berkas yang bisa dikenali pemiliknya, termasuk teks non-ASCII", async () => {
    const d = new FakeDrive();
    await syncGoogle(cfg, withTask(base(), "Minum air 💧", "t1", 10), d.fetch);
    expect(d.files).toHaveLength(1);
    expect(d.files[0].name).toMatch(/Daily Tracker/);
    expect(inDrive(d.files[0])).toEqual(["Minum air 💧"]);
    expect(d.files[0].content).not.toContain("tok\"");
  });

  it("dua perangkat berbagi satu berkas dan isinya digabung", async () => {
    const d = new FakeDrive();
    await syncGoogle(cfg, withTask(base(), "Dari HP", "t1", 10), d.fetch);
    const laptop = await syncGoogle(cfg, withTask(base(), "Dari laptop", "t2", 20), d.fetch);
    expect(titles(laptop)).toEqual(["Dari HP", "Dari laptop"]);
    expect(d.files).toHaveLength(1);
    expect(inDrive(d.files[0])).toEqual(["Dari HP", "Dari laptop"]);
  });

  it("tidak menulis bila tidak ada yang berubah", async () => {
    const d = new FakeDrive();
    const merged = await syncGoogle(cfg, withTask(base(), "x", "t1", 10), d.fetch);
    await syncGoogle(cfg, merged, d.fetch);
    expect([d.creates, d.updates]).toEqual([1, 0]);
  });

  it("perangkat lain menulis di tengah sinkron: dibaca ulang, tidak ditimpa", async () => {
    const d = new FakeDrive();
    const f = d.add(JSON.stringify(withTask(base(), "Awal", "t0", 5)));
    d.beforeWriteCheck = () => { f.content = JSON.stringify(withTask(withTask(base(), "Awal", "t0", 5), "Menyela", "t9", 15)); f.rev++; };
    const merged = await syncGoogle(cfg, withTask(base(), "Milikku", "t1", 10), d.fetch);
    expect(titles(merged)).toEqual(["Awal", "Menyela", "Milikku"]);
    expect(inDrive(f)).toEqual(["Awal", "Menyela", "Milikku"]);
  });

  it("dua berkas kembar (dibuat bersamaan) digabung ke yang pertama, tanpa menghapus apa pun", async () => {
    const d = new FakeDrive();
    const a = d.add(JSON.stringify(withTask(base(), "A", "t1", 5)));
    const b = d.add(JSON.stringify(withTask(base(), "B", "t2", 6)));
    const merged = await syncGoogle(cfg, base(), d.fetch);
    expect(titles(merged)).toEqual(["A", "B"]);
    expect(inDrive(a)).toEqual(["A", "B"]);
    expect(inDrive(b)).toEqual(["B"]);
    await syncGoogle(cfg, merged, d.fetch);
    expect(d.updates).toBe(1);
  });

  it("berkas yang dibuang ke Sampah tidak dipakai lagi; data perangkat dikirim ke berkas baru", async () => {
    const d = new FakeDrive();
    d.add(JSON.stringify(withTask(base(), "Lama", "t1", 5)), { trashed: true });
    await syncGoogle(cfg, withTask(base(), "Masih ada", "t2", 6), d.fetch);
    expect(inDrive(d.files[1])).toEqual(["Masih ada"]);
  });

  it("berkas rusak tidak ditimpa", async () => {
    const d = new FakeDrive();
    const f = d.add("{ rusak");
    await expect(syncGoogle(cfg, withTask(base(), "x", "t1", 1), d.fetch)).rejects.toMatchObject({ code: "format", message: expect.stringContaining("Google Drive") });
    expect(f.content).toBe("{ rusak");
  });

  const denied = (reason: string) => { const d = new FakeDrive(); d.deny = () => ({ status: 403, body: JSON.stringify({ error: { errors: [{ reason }] } }) }); return d; };
  it.each([
    ["storageQuotaExceeded", "full", /penuh/],
    ["insufficientPermissions", "auth", /izin/i],
    ["userRateLimitExceeded", "unknown", /sibuk/],
    ["accessNotConfigured", "unknown", /Drive API/],
  ])("403 %s dijelaskan", async (reason, code, message) => {
    await expect(syncGoogle(cfg, base(), denied(reason).fetch)).rejects.toMatchObject({ code, message: expect.stringMatching(message) });
  });

  it("token kedaluwarsa: auth; tanpa internet: network", async () => {
    await expect(syncGoogle({ ...cfg, token: "basi" }, base(), new FakeDrive().fetch)).rejects.toMatchObject({ code: "auth" });
    await expect(syncGoogle(cfg, base(), (async () => { throw new TypeError("x"); }) as unknown as typeof fetch)).rejects.toMatchObject({ code: "network" });
  });
});

it("fetchEmail membaca alamat akun", async () => {
  expect(await fetchEmail("tok", new FakeDrive().fetch)).toBe("dewi@gmail.com");
});
