const DAY = 86_400_000;

/** Data hanya ada di browser ini, jadi ingatkan sebelum catatannya hilang bersama browsernya. Safari di iPhone bisa menghapus data situs yang sepekan tidak dibuka. */
export function needsBackup(i: { recordedDays: number; synced: boolean; backupAt: number | null; now: number }): boolean {
  return !i.synced && i.recordedDays >= 3 && (i.backupAt === null || i.now - i.backupAt > 30 * DAY);
}
