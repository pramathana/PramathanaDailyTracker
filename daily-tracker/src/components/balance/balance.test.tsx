import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LifeWheel } from "./LifeWheel";
import { AreaEditor } from "./AreaEditor";

const areas = ["Health", "Mind", "Money", "Work", "Love", "Family"].map((name, i) => ({
  id: `a${i}`, name, color: "#7fd4e6", position: i,
}));

describe("LifeWheel", () => {
  it("lists all 6 default areas", () => {
    render(<LifeWheel areas={areas} scores={{}} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
  });
  it("area tanpa isi disebut begitu, bukan 0% yang terbaca seperti gagal", () => {
    render(<LifeWheel areas={areas} scores={{ a0: 80 }} />);
    const rows = screen.getAllByRole("listitem");
    expect(within(rows[0]).getByText("80%")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Belum ada tujuan atau kebiasaan")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Roda keseimbangan/ })).toBeInTheDocument();
  });
  it("clamps out-of-range scores", () => {
    render(<LifeWheel areas={areas} scores={{ a0: 150, a1: -10 }} />);
    expect(screen.getByText("100%")).toBeInTheDocument();
  });
  it("handles an empty area list", () => {
    render(<LifeWheel areas={[]} scores={{}} />);
    expect(screen.getByText(/Belum ada area/)).toBeInTheDocument();
  });
});

describe("AreaEditor", () => {
  const noop = async () => {};
  it("add creates an area", async () => {
    const create = vi.fn(async () => {});
    render(<AreaEditor areas={areas} actions={{ create, rename: noop, remove: noop }} />);
    await userEvent.type(screen.getByLabelText("Area baru"), "Hobi");
    await userEvent.click(screen.getByRole("button", { name: "Tambah area" }));
    expect(create).toHaveBeenCalledWith({ name: "Hobi", color: expect.any(String) });
  });
  it("delete explains that items move to 'Tanpa area'", async () => {
    const remove = vi.fn(async () => {});
    render(<AreaEditor areas={areas} actions={{ create: noop, rename: noop, remove }} />);
    expect(screen.getByText(/Tanpa area/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Hapus Health" }));
    expect(remove).toHaveBeenCalledWith("a0");
  });
});
