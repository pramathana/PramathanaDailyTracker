import { dayMessage, slotOf } from "./dashboard";
import { availableStarters, HABIT_STARTERS } from "./starters";

describe("slotOf", () => {
  it.each([[5, "morning"], [10, "morning"], [11, "afternoon"], [17, "afternoon"], [18, "evening"], [23, "evening"], [2, "evening"]])("jam %i masuk %s", (h, s) => {
    expect(slotOf(h as number)).toBe(s);
  });
});

describe("dayMessage", () => {
  it("mengajak mulai saat belum ada isi", () => expect(dayMessage(0, 0, 8)).toMatch(/Pilih satu kebiasaan/));
  it("menyebut sisa saat berjalan", () => expect(dayMessage(3, 5, 14)).toMatch(/2 lagi/));
  it("merayakan saat selesai semua", () => expect(dayMessage(5, 5, 20)).toMatch(/Semua selesai/));
  it("belum mulai di malam hari tetap memberi satu langkah kecil", () => expect(dayMessage(0, 4, 21)).toMatch(/satu/i));
});

describe("starters", () => {
  it("menyembunyikan yang sudah dipakai tanpa peduli huruf besar", () => {
    const first = HABIT_STARTERS[0];
    expect(availableStarters([first.name.toUpperCase()])).toHaveLength(HABIT_STARTERS.length - 1);
  });
});
