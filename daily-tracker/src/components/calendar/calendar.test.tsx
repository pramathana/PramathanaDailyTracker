import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CalendarPage from "@/app/(app)/calendar/page";
import { addDays, longDate, monthYear } from "@/domain/dates";
import { Data, TODAY, button, saved, show } from "@/test/page";

const NEXT = `${addDays(`${TODAY.slice(0, 7)}-01`, 31).slice(0, 7)}`;

describe("Kalender", () => {
  it("memilih tanggal di bulan depan lalu menulis tugas untuknya", async () => {
    show(<CalendarPage />);
    await userEvent.click(button("Bulan berikutnya"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(monthYear(`${NEXT}-01`));
    await userEvent.click(button(longDate(`${NEXT}-15`)));
    await userEvent.click(button("Tulis tugas baru"));
    await userEvent.type(screen.getByLabelText("Tugas baru"), "Cek gigi");
    await userEvent.click(button("Tambah tugas"));
    expect(saved().tasks[0]).toMatchObject({ title: "Cek gigi", date: `${NEXT}-15` });
    expect(button(`${longDate(`${NEXT}-15`)}, 1 tugas`)).toBeInTheDocument();
    await userEvent.click(button("Bulan ini"));
    expect(screen.getByRole("heading", { name: longDate(TODAY) })).toBeInTheDocument();
  });
  it("sorotan bulan ini menghitung yang selesai", () => {
    show(<CalendarPage />, new Data().task("A", { done: true }).checkin(TODAY, { note: "Hujan" }));
    const card = screen.getByRole("heading", { name: "Sorotan bulan ini" }).closest("section")!;
    expect(within(card).getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("Hujan")).toBeInTheDocument();
  });
});
