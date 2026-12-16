import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodayView, type Task } from "./TodayView";

const mk = (o: Partial<Task>): Task => ({
  id: crypto.randomUUID(), title: "t", slot: "morning", done: false, weight: 1, ...o,
});
const noop = async () => {};
const actions = { add: noop, toggle: noop, remove: noop };

describe("TodayView", () => {
  it("shows 33% for 1 of 3 done", () => {
    render(<TodayView tasks={[mk({ done: true }), mk({}), mk({})]} actions={actions} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33");
  });

  it("empty day shows 0% and an invitation to add a task", () => {
    render(<TodayView tasks={[]} actions={actions} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByText(/Belum ada tugas/)).toBeInTheDocument();
  });

  it("groups tasks under Pagi / Siang / Malam", () => {
    render(<TodayView tasks={[mk({ title: "Olahraga", slot: "morning" }), mk({ title: "Yoga", slot: "evening" })]} actions={actions} />);
    expect(screen.getByRole("heading", { name: "Pagi" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Malam" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Siang" })).not.toBeInTheDocument();
  });

  it("toggling optimistically updates score and calls the action", async () => {
    const toggle = vi.fn(async () => {});
    const t = mk({ id: "x1", title: "Baca" });
    render(<TodayView tasks={[t]} actions={{ ...actions, toggle }} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Baca" }));
    expect(toggle).toHaveBeenCalledWith("x1", true);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("adding a task calls add with title and slot, and clears the input", async () => {
    const add = vi.fn(async () => {});
    render(<TodayView tasks={[]} actions={{ ...actions, add }} />);
    await userEvent.type(screen.getByLabelText("Tugas baru"), "Olahraga");
    await userEvent.selectOptions(screen.getByLabelText("Waktu"), "evening");
    await userEvent.click(screen.getByRole("button", { name: "Tambah" }));
    expect(add).toHaveBeenCalledWith({ title: "Olahraga", slot: "evening" });
    expect(screen.getByLabelText("Tugas baru")).toHaveValue("");
  });

  it("ignores blank titles", async () => {
    const add = vi.fn(async () => {});
    render(<TodayView tasks={[]} actions={{ ...actions, add }} />);
    await userEvent.type(screen.getByLabelText("Tugas baru"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Tambah" }));
    expect(add).not.toHaveBeenCalled();
  });
});

describe("TodayView with habits", () => {
  it("habit items count toward the score", () => {
    render(<TodayView tasks={[mk({ done: true })]} extraItems={[{ done: false, weight: 1 }]} actions={actions} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
  });
});
