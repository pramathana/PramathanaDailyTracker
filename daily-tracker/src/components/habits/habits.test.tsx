import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HabitsPage from "@/app/(app)/habits/page";
import { addDays, weekday } from "@/domain/dates";
import { weekDates } from "@/domain/habits";
import { Data, TODAY, button, menu, saved, show } from "@/test/page";

const START = addDays(TODAY, -20);
const tab = (name: string) => userEvent.click(screen.getByRole("radio", { name }));

describe("Kebiasaan", () => {
  it("pengguna baru langsung melihat ide, dan memilih satu tidak menutup daftarnya", async () => {
    show(<HabitsPage />);
    await userEvent.click(button(/Pakai Meditasi 5 menit/));
    expect(button(/Pakai Baca buku/)).toBeInTheDocument();
    await tab("Hari");
    await userEvent.click(screen.getByRole("checkbox", { name: "Meditasi 5 menit" }));
    expect(saved().logs[0]).toMatchObject({ date: TODAY, value: 1 });
  });
  it("hitungan: kurang mati di nol, centang mengisi penuh targetnya", async () => {
    show(<HabitsPage />, new Data().habit("Minum air", { kind: "counter", target: 3 }));
    expect(button("Kurangi Minum air")).toBeDisabled();
    await userEvent.click(button("Tambah Minum air"));
    expect(screen.getByText("1/3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Minum air" }));
    expect(screen.getByText("3/3")).toBeInTheDocument();
  });
  it("dikelompokkan per area dengan jumlah selesai", () => {
    const d = new Data();
    show(<HabitsPage />, d.habit("Yoga", { areaId: d.d.areas[0].id }).log(TODAY).habit("Bebas"));
    expect(screen.getByRole("heading", { name: "Kesehatan" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tanpa area" })).toBeInTheDocument();
    expect(screen.getByText("1/1")).toBeInTheDocument();
  });
  it("'hari tanpa' menghitung hari dan bisa dimulai ulang, lalu diurungkan", async () => {
    show(<HabitsPage />, new Data().habit("Bebas gula", { kind: "without", startDate: addDays(TODAY, -6) }));
    expect(screen.getByText("Bertahan 6 hari")).toBeInTheDocument();
    await menu("Bebas gula", "Mulai ulang hitungan");
    expect(screen.getByText("Bertahan 0 hari")).toBeInTheDocument();
    await userEvent.click(button("Urungkan"));
    expect(screen.getByText("Bertahan 6 hari")).toBeInTheDocument();
  });
  it("mengubah nama tanpa menawarkan ganti jenis", async () => {
    show(<HabitsPage />, new Data().habit("Minum air", { kind: "counter", target: 3 }));
    await menu("Minum air", "Ubah");
    expect(screen.queryByRole("radiogroup", { name: "Jenis" })).toBeNull();
    await userEvent.type(screen.getByLabelText("Nama kebiasaan"), " putih");
    fireEvent.change(screen.getByLabelText("Target sehari"), { target: { value: "8" } });
    await userEvent.click(button("Simpan"));
    expect(saved().habits[0]).toMatchObject({ name: "Minum air putih", target: 8, kind: "counter" });
  });
  it("menambah dari kolom area langsung memakai area itu, dengan jumlah per pekan", async () => {
    const d = new Data();
    show(<HabitsPage />, d.habit("Yoga", { areaId: d.d.areas[0].id }));
    await userEvent.click(button("Tambah kebiasaan di Kesehatan"));
    await userEvent.type(screen.getByLabelText("Kebiasaan baru"), "Renang");
    await userEvent.click(screen.getByRole("radio", { name: "Beberapa kali sepekan" }));
    fireEvent.change(screen.getByLabelText("Kali sepekan"), { target: { value: "2" } });
    await userEvent.click(button("Tambah kebiasaan"));
    expect(saved().habits[1]).toMatchObject({ name: "Renang", cadence: "weekly", perWeek: 2, areaId: saved().areas[0].id });
  });
  it("tabel pekan: hari lewat bisa dicatat susulan, hari depan terkunci", async () => {
    show(<HabitsPage />, new Data().habit("Yoga", { startDate: START }));
    await tab("Pekan");
    await userEvent.click(button("Pekan sebelumnya"));
    const monday = weekDates(addDays(TODAY, -7))[0];
    await userEvent.click(button(`Yoga, ${weekday(monday)}`));
    expect(saved().logs[0]).toMatchObject({ date: monday, value: 1 });
    await userEvent.click(button(`Yoga, ${weekday(monday)}`));
    expect(saved().logs[0]).toMatchObject({ date: monday, value: 0 });
    await userEvent.click(button("Kembali ke hari ini"));
    const last = weekDates(TODAY)[6];
    if (last > TODAY) expect(button(`Yoga, ${weekday(last)}`)).toBeDisabled();
  });
});
