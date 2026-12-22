import { needsBackup } from "./backup";
const DAY = 864e5, NOW = 1_800_000_000_000;
const p = { recordedDays: 20, synced: false, backupAt: null, now: NOW };
describe("needsBackup", () => {
  it("mengingatkan bila sudah ada 14 hari catatan tanpa sinkron dan tanpa cadangan", () => {
    expect(needsBackup(p)).toBe(true);
    expect(needsBackup({ ...p, recordedDays: 13 })).toBe(false);
  });
  it("diam bila sinkron aktif atau baru dicadangkan; ingatkan lagi setelah 30 hari", () => {
    expect(needsBackup({ ...p, synced: true })).toBe(false);
    expect(needsBackup({ ...p, backupAt: NOW - 29 * DAY })).toBe(false);
    expect(needsBackup({ ...p, backupAt: NOW - 31 * DAY })).toBe(true);
  });
});
