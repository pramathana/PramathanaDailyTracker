import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JournalScreen from "@/app/(app)/journal/page";
import { addDays, longDate } from "@/domain/dates";
import { Data, TODAY, button, saved, show } from "@/test/page";

const YESTERDAY = addDays(TODAY, -1);
const sheet = () => screen.getByRole("textbox", { name: "Catatan hari ini" });

describe("Jurnal", () => {
  it("tersimpan sendiri setelah berhenti mengetik", () => {
    show(<JournalScreen />);
    vi.useFakeTimers();
    fireEvent.change(sheet(), { target: { value: "Kopi pagi" } });
    act(() => { vi.advanceTimersByTime(900); });
    vi.useRealTimers();
    expect(saved().checkins[0]).toMatchObject({ date: TODAY, note: "Kopi pagi" });
  });
  it("pindah lembar sebelum jeda tidak menghilangkan tulisan, dan tiap lembar menyimpan ke tanggalnya", async () => {
    show(<JournalScreen />, new Data().checkin(YESTERDAY, { note: "Lama" }));
    fireEvent.change(sheet(), { target: { value: "Baru" } });
    await userEvent.click(button(`Buka ${longDate(YESTERDAY)}`));
    expect(sheet()).toHaveValue("Lama");
    await userEvent.type(sheet(), " sekali");
    await userEvent.click(button(`Buka ${longDate(TODAY)}`));
    expect(sheet()).toHaveValue("Baru");
    expect(Object.fromEntries(saved().checkins.map((c) => [c.date, c.note]))).toEqual({ [TODAY]: "Baru", [YESTERDAY]: "Lama sekali" });
  });
  it("menutup halaman sebelum jeda tetap menyimpan", () => {
    show(<JournalScreen />);
    fireEvent.change(sheet(), { target: { value: "Terburu-buru" } });
    act(() => { window.dispatchEvent(new Event("pagehide")); });
    expect(saved().checkins[0].note).toBe("Terburu-buru");
  });
});
