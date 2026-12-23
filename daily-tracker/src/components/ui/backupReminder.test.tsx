import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { BackupReminder } from "./BackupReminder";

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllEnvs());

it("menawarkan masuk dengan Google bila tersedia; tanpa itu tetap menawarkan cadangan", async () => {
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "id");
  const onGoogle = vi.fn(), onBackup = vi.fn();
  const { unmount } = render(<BackupReminder days={3} onBackup={onBackup} onGoogle={onGoogle} />);
  await userEvent.click(screen.getByRole("button", { name: "Simpan ke Google Drive" }));
  expect(onGoogle).toHaveBeenCalledTimes(1);
  unmount();
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
  render(<BackupReminder days={3} onBackup={onBackup} onGoogle={onGoogle} />);
  expect(screen.queryByRole("button", { name: "Simpan ke Google Drive" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Unduh cadangan" }));
  expect(onBackup).toHaveBeenCalledTimes(1);
});

it("Nanti: diam sepekan, lalu mengingatkan lagi", async () => {
  const el = <BackupReminder days={3} onBackup={vi.fn()} onGoogle={vi.fn()} />;
  const a = render(el);
  await userEvent.click(screen.getByRole("button", { name: "Nanti" }));
  a.unmount();
  const b = render(el);
  expect(screen.queryByRole("button", { name: "Nanti" })).toBeNull();
  b.unmount();
  const now = Date.now();
  vi.spyOn(Date, "now").mockReturnValue(now + 8 * 864e5);
  render(el);
  expect(screen.getByRole("button", { name: "Nanti" })).toBeInTheDocument();
  vi.restoreAllMocks();
});
