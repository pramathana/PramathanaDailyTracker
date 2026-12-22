import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GoalsView, type GoalVM } from "./GoalsView";

const mk = (i: number, o: Partial<GoalVM> = {}): GoalVM => ({
  id: `g${i}`, title: `Goal ${i}`, areaId: null, year: 2027, target: 100, progress: 0, ...o,
});
const noop = () => {};
const actions = { create: noop, update: noop, progress: noop, reorder: noop, remove: noop };

describe("GoalsView", () => {
  it("clamps progress above target to the target before saving", async () => {
    const progress = vi.fn();
    render(<GoalsView goals={[mk(1, { progress: 10 })]} year={2027} areas={[]} actions={{ ...actions, progress }} />);
    const input = screen.getByLabelText("Progres Goal 1");
    await userEvent.clear(input);
    await userEvent.type(input, "250");
    await userEvent.tab();
    expect(progress).toHaveBeenLastCalledWith("g1", 100);
  });

  it("11th goal in the same year shows the limit notice instead of creating", async () => {
    const create = vi.fn();
    const goals = Array.from({ length: 10 }, (_, i) => mk(i + 1));
    render(<GoalsView goals={goals} year={2027} areas={[]} actions={{ ...actions, create }} />);
    await userEvent.click(screen.getByRole("button", { name: "Tulis tujuan baru" }));
    expect(screen.getByText(/Batas 10 tujuan/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Tujuan baru")).toBeNull();
    expect(create).not.toHaveBeenCalled();
  });

  it("reorder calls the action with the new id order", async () => {
    const reorder = vi.fn();
    render(<GoalsView goals={[mk(1), mk(2), mk(3)]} year={2027} areas={[]} actions={{ ...actions, reorder }} />);
    await userEvent.click(screen.getByRole("button", { name: "Menu Goal 1" }));
    await userEvent.click(screen.getByRole("button", { name: "Turunkan" }));
    expect(reorder).toHaveBeenCalledWith(["g2", "g1", "g3"]);
  });

  it("creates a goal with title, year and target", async () => {
    const create = vi.fn();
    render(<GoalsView goals={[]} year={2027} areas={[]} actions={{ ...actions, create }} />);
    await userEvent.type(screen.getByLabelText("Tujuan baru"), "Lari 10K");
    await userEvent.click(screen.getByRole("button", { name: "Tambah tujuan" }));
    expect(create).toHaveBeenCalledWith({ title: "Lari 10K", areaId: null, year: 2027, target: 100 });
  });

  it("tombol cepat menambah 1 untuk target kecil dan 5 untuk target besar, mentok di target", async () => {
    const progress = vi.fn();
    render(<GoalsView goals={[mk(1, { target: 24, progress: 23 }), mk(2, { progress: 98 })]} year={2027} areas={[]} actions={{ ...actions, progress }} />);
    await userEvent.click(screen.getByRole("button", { name: "Tambah 1 ke Goal 1" }));
    expect(progress).toHaveBeenLastCalledWith("g1", 24);
    await userEvent.click(screen.getByRole("button", { name: "Tambah 5 ke Goal 2" }));
    expect(progress).toHaveBeenLastCalledWith("g2", 100);
  });

  it("mengubah judul dan target", async () => {
    const update = vi.fn();
    render(<GoalsView goals={[mk(1)]} year={2027} areas={[]} actions={{ ...actions, update }} />);
    await userEvent.click(screen.getByRole("button", { name: "Menu Goal 1" }));
    await userEvent.click(screen.getByRole("button", { name: "Ubah" }));
    await userEvent.type(screen.getByLabelText("Nama tujuan"), " baru");
    await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(update).toHaveBeenCalledWith("g1", { title: "Goal 1 baru", areaId: null, target: 100 });
  });
});
