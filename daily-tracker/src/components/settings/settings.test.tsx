import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { SettingsForm, type SettingsFormProps } from "./SettingsForm";

const make = (o: Partial<SettingsFormProps> = {}): SettingsFormProps => ({
  profile: { displayName: "Dewi", tz: "Asia/Jakarta", theme: "auto", perfMode: "auto" },
  onSaveProfile: vi.fn(),
  sync: {
    config: null, status: { state: "off" },
    onSave: vi.fn(), onTest: vi.fn(async () => {}), onSyncNow: vi.fn(async () => {}),
  },
  data: { exportJson: vi.fn(() => "{}"), importJson: vi.fn(), resetAll: vi.fn() },
  ...o,
});

describe("SettingsForm profile", () => {
  it("saves the edited profile and applies the theme", async () => {
    const p = make();
    render(<SettingsForm {...p} />);
    const name = screen.getByLabelText("Nama");
    await userEvent.clear(name);
    await userEvent.type(name, "Dewi S");
    await userEvent.selectOptions(screen.getByLabelText("Tema"), "dark");
    await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(p.onSaveProfile).toHaveBeenCalledWith({ displayName: "Dewi S", tz: "Asia/Jakarta", theme: "dark", perfMode: "auto" });
  });
});

describe("SettingsForm GitHub sync", () => {
  const fill = async (repo: string, token: string) => {
    await userEvent.type(screen.getByLabelText("Repo data"), repo);
    await userEvent.type(screen.getByLabelText("Token GitHub"), token);
  };

  it("token field is a password input", () => {
    render(<SettingsForm {...make()} />);
    expect(screen.getByLabelText("Token GitHub")).toHaveAttribute("type", "password");
  });

  it("rejects a malformed repo and does not save", async () => {
    const p = make();
    render(<SettingsForm {...p} />);
    await fill("bukan-repo", "ghp_x");
    await userEvent.click(screen.getByRole("button", { name: "Simpan & sinkron" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/pemilik\/nama/);
    expect(p.sync.onSave).not.toHaveBeenCalled();
  });

  it("saves config with default path and branch", async () => {
    const p = make();
    render(<SettingsForm {...p} />);
    await fill("dewi/data-tracker", "ghp_x");
    await userEvent.click(screen.getByRole("button", { name: "Simpan & sinkron" }));
    expect(p.sync.onSave).toHaveBeenCalledWith({ token: "ghp_x", repo: "dewi/data-tracker", path: "daily-tracker/data.json", branch: "main" });
  });

  it("test connection shows success or the error message", async () => {
    const onTest = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Token ditolak"));
    render(<SettingsForm {...make({ sync: { ...make().sync, onTest } })} />);
    await fill("dewi/data-tracker", "ghp_x");
    await userEvent.click(screen.getByRole("button", { name: "Tes koneksi" }));
    expect(await screen.findByText("Terhubung ✓")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tes koneksi" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Token ditolak");
  });

  it("when connected: shows repo (never the token), sync-now and disconnect", async () => {
    const cfg = { token: "ghp_SECRET", repo: "dewi/data-tracker", path: "daily-tracker/data.json", branch: "main" };
    const p = make({ sync: { ...make().sync, config: cfg, status: { state: "ok", at: Date.now() } } });
    const { container } = render(<SettingsForm {...p} />);
    expect(screen.getByText(/dewi\/data-tracker/)).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("ghp_SECRET");
    await userEvent.click(screen.getByRole("button", { name: "Sinkron sekarang" }));
    expect(p.sync.onSyncNow).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Putuskan" }));
    expect(p.sync.onSave).toHaveBeenCalledWith(null);
  });

  it("shows the sync error message", () => {
    const cfg = { token: "t", repo: "a/b", path: "p", branch: "main" };
    render(<SettingsForm {...make({ sync: { ...make().sync, config: cfg, status: { state: "error", message: "Konflik versi" } } })} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Konflik versi");
  });
});

describe("SettingsForm data", () => {
  it("import: valid file calls importJson; invalid shows an error", async () => {
    const importJson = vi.fn().mockImplementationOnce(() => {}).mockImplementationOnce(() => { throw new Error("Bukan file JSON yang valid."); });
    render(<SettingsForm {...make({ data: { ...make().data, importJson } })} />);
    const input = screen.getByLabelText("Impor data (JSON)");
    await userEvent.upload(input, new File(["{}"], "a.json", { type: "application/json" }));
    await waitFor(() => expect(importJson).toHaveBeenCalledWith("{}"));
    expect(await screen.findByText("Data berhasil digabungkan.")).toBeInTheDocument();
    await userEvent.upload(input, new File(["x"], "b.json", { type: "application/json" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Bukan file JSON");
  });

  it("export reads the current data", async () => {
    const p = make();
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    render(<SettingsForm {...p} />);
    await userEvent.click(screen.getByRole("button", { name: "Ekspor data (JSON)" }));
    expect(p.data.exportJson).toHaveBeenCalled();
  });

  it("reset stays disabled until HAPUS is typed exactly", async () => {
    const p = make();
    render(<SettingsForm {...p} />);
    const btn = screen.getByRole("button", { name: "Hapus semua data" });
    expect(btn).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/Ketik HAPUS/), "hapus");
    expect(btn).toBeDisabled();
    await userEvent.clear(screen.getByLabelText(/Ketik HAPUS/));
    await userEvent.type(screen.getByLabelText(/Ketik HAPUS/), "HAPUS");
    await userEvent.click(btn);
    expect(p.data.resetAll).toHaveBeenCalled();
  });
});
