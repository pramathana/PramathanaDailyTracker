import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodayPage from "@/app/(app)/today/page";
import { addDays, longDate, weekday } from "@/domain/dates";
import { Data, TODAY, button, menu, saved, show } from "@/test/page";

const YESTERDAY = addDays(TODAY, -1), TOMORROW = addDays(TODAY, 1);
const score = () => screen.getByRole("progressbar").getAttribute("aria-valuenow");
const day = (date: string) => button(new RegExp(`^${longDate(date)}`));
/** Hari dalam strip pekan yang sama; pindah pekan dulu bila perlu. */
async function go(date: string, dir: "Pekan sebelumnya" | "Pekan berikutnya") {
  if (!screen.queryByRole("button", { name: new RegExp(`^${longDate(date)}`) })) await userEvent.click(button(dir));
  await userEvent.click(day(date));
}

describe("Hari ini", () => {
  it("skor naik saat tugas dicentang, dan rinciannya ikut", async () => {
    show(<TodayPage />, new Data().task("A", { done: true }).task("B").task("C"));
    expect(score()).toBe("33");
    expect(screen.getByText("1 dari 3 selesai, 2 belum")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "B" }));
    expect(score()).toBe("67");
  });
  it("hari kosong langsung menampilkan formulir dan kebiasaan siap pakai", async () => {
    show(<TodayPage />);
    expect(score()).toBe("0");
    expect(screen.getByLabelText("Tugas baru")).toBeInTheDocument();
    expect(saved().habits).toEqual([]);
    await userEvent.click(button(/Pakai Baca buku/));
    expect(saved().habits[0]).toMatchObject({ name: "Baca buku", target: 10 });
  });
  it("menulis tugas berjam: waktu harinya mengikuti jam dan pilihan Pagi/Siang/Malam hilang; judul kosong diabaikan", async () => {
    show(<TodayPage />);
    await userEvent.click(button("Tambah tugas"));
    expect(saved().tasks).toEqual([]);
    await userEvent.type(screen.getByLabelText("Tugas baru"), " Gym ");
    fireEvent.change(screen.getByLabelText(/^Jam/), { target: { value: "19:30" } });
    expect(screen.queryByRole("radio", { name: "Pagi" })).toBeNull();
    await userEvent.click(screen.getByRole("radio", { name: "Kesehatan" }));
    await userEvent.click(button("Tambah tugas"));
    const d = saved();
    expect(d.tasks[0]).toMatchObject({ title: "Gym", time: "19:30", slot: "evening", date: TODAY, areaId: d.areas[0].id });
    expect(screen.getAllByText("19.30").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Tugas baru")).toHaveValue("");
  });
  it("jadwal diurutkan menurut jam", () => {
    show(<TodayPage />, new Data().task("Siang", { time: "13:00" }).task("Subuh", { time: "05:00" }).task("Pagi", { time: "08:00" }));
    expect(screen.getAllByRole("checkbox").map((c) => c.getAttribute("aria-label"))).toEqual(["Subuh", "Pagi", "Siang"]);
  });
  it("pelacak: hitungan, suasana hati, energi 1-5, dan syukur", async () => {
    show(<TodayPage />, new Data().habit("Minum air", { kind: "counter", target: 2 }));
    expect(button("Kurangi Minum air")).toBeDisabled();
    await userEvent.click(button("Tambah Minum air"));
    expect(screen.getByText("1 dari 2")).toBeInTheDocument();
    await userEvent.click(button("Tambah Minum air"));
    expect(score()).toBe("100");
    await userEvent.click(screen.getByRole("radio", { name: "Baik" }));
    await userEvent.click(screen.getByRole("radio", { name: "Energi 4" }));
    await userEvent.type(screen.getByLabelText(/disyukuri/), "Hujan sore");
    await userEvent.tab();
    expect(saved().checkins[0]).toMatchObject({ date: TODAY, mood: 4, energy: 80, note: "Hujan sore" });
  });
});

describe("mengubah tugas lewat menu", () => {
  it("mengganti nama dan memindahkannya ke besok", async () => {
    show(<TodayPage />, new Data().task("Lapran"));
    await menu("Lapran", "Ubah");
    await userEvent.clear(screen.getByLabelText("Nama tugas"));
    await userEvent.type(screen.getByLabelText("Nama tugas"), "Laporan");
    fireEvent.change(screen.getByLabelText("Tanggal"), { target: { value: TOMORROW } });
    await userEvent.click(button("Simpan"));
    expect(screen.queryByRole("checkbox", { name: "Laporan" })).toBeNull();
    await go(TOMORROW, "Pekan berikutnya");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(weekday(TOMORROW));
    expect(screen.getByRole("checkbox", { name: "Laporan" })).toBeInTheDocument();
  });
  it("tunda sehari", async () => {
    show(<TodayPage />, new Data().task("Nanti saja"));
    await menu("Nanti saja", "Tunda sehari");
    expect(saved().tasks[0].date).toBe(TOMORROW);
    expect(within(screen.getByRole("heading", { name: "Akan datang" }).closest("section")!).getByText("Nanti saja")).toBeInTheDocument();
  });
  it("Escape menutup menu dan membatalkan ubahan", async () => {
    show(<TodayPage />, new Data().task("Tetap"));
    await userEvent.click(button("Menu Tetap"));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Ubah" })).toBeNull();
    await menu("Tetap", "Ubah");
    await userEvent.type(screen.getByLabelText("Nama tugas"), "zzz{Escape}");
    expect(screen.getByRole("checkbox", { name: "Tetap" })).toBeInTheDocument();
  });
  it("menghapus menawarkan Urungkan, lalu tawaran itu hilang sendiri", async () => {
    show(<TodayPage />, new Data().task("Penting"));
    await menu("Penting", "Hapus");
    expect(screen.queryByRole("checkbox")).toBeNull();
    await userEvent.click(button("Urungkan"));
    expect(screen.getByRole("checkbox", { name: "Penting" })).toBeInTheDocument();
    vi.useFakeTimers();
    fireEvent.click(button("Menu Penting"));
    fireEvent.click(button("Hapus"));
    expect(button("Urungkan")).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(8100); });
    expect(screen.queryByRole("button", { name: "Urungkan" })).toBeNull();
    vi.useRealTimers();
  });
});

describe("hari lain", () => {
  it("tugas kemarin yang belum selesai bisa dipindahkan ke hari ini", async () => {
    show(<TodayPage />, new Data().task("Bayar listrik", { date: YESTERDAY }).task("Beres", { date: YESTERDAY, done: true }));
    const card = screen.getByRole("heading", { name: "Terbawa" }).closest("section")!;
    expect(within(card).queryByText("Beres")).toBeNull();
    await userEvent.click(button("Pindahkan Bayar listrik ke hari ini"));
    expect(screen.getByRole("checkbox", { name: "Bayar listrik" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Terbawa" })).toBeNull();
  });
  it("mencatat susulan menyimpan ke tanggal yang dipilih, termasuk suasana hati", async () => {
    show(<TodayPage />, new Data().habit("Yoga", { startDate: addDays(TODAY, -10) }));
    await go(YESTERDAY, "Pekan sebelumnya");
    await userEvent.click(screen.getByRole("checkbox", { name: "Yoga" }));
    await userEvent.click(screen.getByRole("radio", { name: "Hebat" }));
    expect(saved().logs.map((l) => [l.date, l.value])).toEqual([[YESTERDAY, 1]]);
    expect(saved().checkins.map((x) => [x.date, x.mood])).toEqual([[YESTERDAY, 5]]);
    await userEvent.click(button("Kembali ke hari ini"));
    expect(screen.getByRole("checkbox", { name: "Yoga" })).not.toBeChecked();
  });
});
