import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsForm } from "./SettingsForm";

const profile = { displayName: "Dewi", tz: "Asia/Jakarta", theme: "auto" as const, perfMode: "auto" as const };
const noop = async () => {};

describe("SettingsForm", () => {
  it("saves the edited profile", async () => {
    const update = vi.fn(async () => {});
    render(<SettingsForm profile={profile} actions={{ update, deleteAccount: noop }} />);
    const name = screen.getByLabelText("Nama");
    await userEvent.clear(name);
    await userEvent.type(name, "Dewi S");
    await userEvent.selectOptions(screen.getByLabelText("Tema"), "dark");
    await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(update).toHaveBeenCalledWith({ displayName: "Dewi S", tz: "Asia/Jakarta", theme: "dark", perfMode: "auto" });
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("delete account stays disabled until HAPUS is typed", async () => {
    const deleteAccount = vi.fn(async () => {});
    render(<SettingsForm profile={profile} actions={{ update: noop, deleteAccount }} />);
    const btn = screen.getByRole("button", { name: "Hapus akun permanen" });
    expect(btn).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/Ketik HAPUS/), "hapus");
    expect(btn).toBeDisabled();
    await userEvent.clear(screen.getByLabelText(/Ketik HAPUS/));
    await userEvent.type(screen.getByLabelText(/Ketik HAPUS/), "HAPUS");
    expect(btn).toBeEnabled();
    await userEvent.click(btn);
    expect(deleteAccount).toHaveBeenCalled();
  });

  it("offers a data export link", () => {
    render(<SettingsForm profile={profile} actions={{ update: noop, deleteAccount: noop }} />);
    expect(screen.getByRole("link", { name: /Ekspor data/ })).toHaveAttribute("href", "/api/export");
  });
});
