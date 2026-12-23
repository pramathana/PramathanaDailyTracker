import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { SettingsForm, type SettingsFormProps } from "./SettingsForm";

const make = (o: Partial<SettingsFormProps> = {}): SettingsFormProps => ({
  profile: { displayName: "Dewi", tz: "Asia/Jakarta", theme: "auto", perfMode: "auto" },
  onSaveProfile: vi.fn(),
  sync: {
    config: null, status: { state: "off" },
    onSave: vi.fn(), onTest: vi.fn(async () => {}), onSyncNow: vi.fn(async () => {}), onGoogle: vi.fn(),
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
    await userEvent.click(screen.getByRole("button", { name: "Sambungkan" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/pemilik\/nama/);
    expect(p.sync.onSave).not.toHaveBeenCalled();
  });

  it("saves config with default path and branch", async () => {
    const p = make();
    render(<SettingsForm {...p} />);
    await fill("dewi/data-tracker", "ghp_x");
    await userEvent.click(screen.getByRole("button", { name: "Sambungkan" }));
    expect(p.sync.onSave).toHaveBeenCalledWith({ token: "ghp_x", repo: "dewi/data-tracker", path: "daily-tracker/data.json", branch: "main" });
  });

  it("satu tombol: dites dulu, dan hanya disimpan bila berhasil", async () => {
    const onTest = vi.fn().mockRejectedValueOnce(new Error("Token ditolak")).mockResolvedValueOnce(undefined);
    const p = make({ sync: { ...make().sync, onTest } });
    render(<SettingsForm {...p} />);
    expect(screen.queryByRole("button", { name: /Tes koneksi/ })).toBeNull();
    await fill("dewi/data-tracker", "ghp_x");
    await userEvent.click(screen.getByRole("button", { name: "Sambungkan" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Token ditolak");
    expect(p.sync.onSave).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Token GitHub")).toHaveValue("ghp_x"); // tidak perlu menempel ulang
    await userEvent.click(screen.getByRole("button", { name: "Sambungkan" }));
    await waitFor(() => expect(p.sync.onSave).toHaveBeenCalledTimes(1));
  });

  it("kolom repo kosong: situs ini dipakai banyak orang, jadi nama pemilik situs tidak boleh terisi", () => {
    render(<SettingsForm {...make()} />);
    expect(screen.getByLabelText("Repo data")).toHaveValue("");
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

describe("SettingsForm Google Drive", () => {
  beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "id"); });
  afterEach(() => { vi.unstubAllEnvs(); });
  const google = { provider: "google" as const, token: "ya29.SECRET", expiresAt: 0, email: "dewi@gmail.com" };

  it("tanpa Client ID pilihan Google tidak ditampilkan", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
    render(<SettingsForm {...make()} />);
    expect(screen.queryByRole("radio", { name: "Google Drive" })).toBeNull();
    expect(screen.getByLabelText("Token GitHub")).toBeInTheDocument();
  });

  it("Google tampil lebih dulu dan cukup satu tombol; GitHub tetap bisa dipilih", async () => {
    const p = make();
    render(<SettingsForm {...p} />);
    expect(screen.queryByLabelText("Token GitHub")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Masuk dengan Google" }));
    expect(p.sync.onGoogle).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("radio", { name: "GitHub" }));
    expect(screen.getByLabelText("Token GitHub")).toBeInTheDocument();
  });

  it("di dalam Instagram: dijelaskan cara membukanya di browser, bukan dibiarkan gagal di Google", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (iPhone) Mobile/15E148 Instagram 300.0");
    render(<SettingsForm {...make()} />);
    expect(screen.queryByRole("button", { name: "Masuk dengan Google" })).toBeNull();
    expect(screen.getByRole("button", { name: "Salin tautan" })).toBeInTheDocument();
    expect(screen.getByText(/Chrome atau Safari/)).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("tersambung: akun terlihat, token tidak; login habis menawarkan masuk lagi", async () => {
    const p = make({ sync: { ...make().sync, config: google, status: { state: "error", message: "Login Google perlu diperbarui.", needsLogin: true } } });
    const { container } = render(<SettingsForm {...p} />);
    expect(screen.getByText("dewi@gmail.com")).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("SECRET");
    expect(screen.queryByRole("button", { name: "Sinkron sekarang" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Masuk lagi dengan Google" }));
    expect(p.sync.onGoogle).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Putuskan" }));
    expect(p.sync.onSave).toHaveBeenCalledWith(null);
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
