import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HabitsView, type HabitVM } from "./HabitsView";

const base: HabitVM = {
  id: "h1", name: "Minum air", kind: "counter", target: 3, cadence: "daily", perWeek: 3,
  startDate: "2026-12-10", logs: [],
};
const noop = async () => {};
const actions = { create: noop, log: noop, reset: noop, remove: noop };
const TODAY = "2026-12-16";

describe("HabitsView", () => {
  it("counter '−' at 0 stays 0 and does not call log with a negative value", async () => {
    const log = vi.fn(async () => {});
    render(<HabitsView habits={[base]} today={TODAY} actions={{ ...actions, log }} areas={[]} />);
    await userEvent.click(screen.getByRole("button", { name: "Kurangi Minum air" }));
    expect(log).not.toHaveBeenCalled();
    expect(screen.getByText("0 / 3")).toBeInTheDocument();
  });

  it("counter '+' increments and calls log(id, today, 1)", async () => {
    const log = vi.fn(async () => {});
    render(<HabitsView habits={[base]} today={TODAY} actions={{ ...actions, log }} areas={[]} />);
    await userEvent.click(screen.getByRole("button", { name: "Tambah Minum air" }));
    expect(log).toHaveBeenCalledWith("h1", TODAY, 1);
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });

  it("shows Selesai when target is reached", () => {
    render(<HabitsView habits={[{ ...base, logs: [{ date: TODAY, value: 3 }] }]} today={TODAY} actions={actions} areas={[]} />);
    expect(screen.getByText("Selesai")).toBeInTheDocument();
  });

  it("check habit toggles via checkbox", async () => {
    const log = vi.fn(async () => {});
    const h: HabitVM = { ...base, id: "h2", name: "Gym", kind: "check", target: 1 };
    render(<HabitsView habits={[h]} today={TODAY} actions={{ ...actions, log }} areas={[]} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Gym" }));
    expect(log).toHaveBeenCalledWith("h2", TODAY, 1);
  });

  it("'without' habit shows days since start", () => {
    const h: HabitVM = { ...base, id: "h3", name: "Bebas gula", kind: "without", target: 1 };
    render(<HabitsView habits={[h]} today={TODAY} actions={actions} areas={[]} />);
    expect(screen.getByText("6 hari")).toBeInTheDocument();
  });

  it("shows the daily streak from logs", () => {
    const h: HabitVM = { ...base, id: "h2", name: "Gym", kind: "check", target: 1,
      logs: [{ date: "2026-12-14", value: 1 }, { date: "2026-12-15", value: 1 }, { date: "2026-12-16", value: 1 }] };
    render(<HabitsView habits={[h]} today={TODAY} actions={actions} areas={[]} />);
    expect(screen.getByText("🔥 3 hari")).toBeInTheDocument();
  });

  it("week grid marks the days that were done", () => {
    const h: HabitVM = { ...base, id: "h2", name: "Gym", kind: "check", target: 1, logs: [{ date: "2026-12-15", value: 1 }] };
    render(<HabitsView habits={[h]} today={TODAY} actions={actions} areas={[]} />);
    expect(screen.getAllByTestId("day-done")).toHaveLength(1);
  });

  it("renders an empty state without habits", () => {
    render(<HabitsView habits={[]} today={TODAY} actions={actions} areas={[]} />);
    expect(screen.getByText(/Belum ada kebiasaan/)).toBeInTheDocument();
  });
});
