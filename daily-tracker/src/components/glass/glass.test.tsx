import { render, screen } from "@testing-library/react";
import { Ring } from "./Ring";
import { GlassCard } from "./GlassCard";
import { getTheme, setTheme } from "@/lib/theme";

describe("Ring", () => {
  it("clamps value below 0 to 0", () => {
    render(<Ring value={-5} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
  it("clamps value above 100 to 100", () => {
    render(<Ring value={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("GlassCard", () => {
  it("has the glass class", () => {
    render(<GlassCard>isi</GlassCard>);
    expect(screen.getByText("isi")).toHaveClass("glass");
  });
});

describe("theme", () => {
  it("setTheme('dark') sets data-theme on <html> and persists", () => {
    setTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(getTheme()).toBe("dark");
  });
  it("auto resolves to system preference attribute", () => {
    setTheme("auto");
    expect(["light", "dark"]).toContain(document.documentElement.dataset.theme);
    expect(getTheme()).toBe("auto");
  });
});

import { setPerf, getPerf } from "@/lib/theme";
describe("perf mode", () => {
  it("lite sets data-perf=lite and persists; full removes it", () => {
    setPerf("lite");
    expect(document.documentElement.dataset.perf).toBe("lite");
    expect(getPerf()).toBe("lite");
    setPerf("full");
    expect(document.documentElement.dataset.perf).toBeUndefined();
    expect(getPerf()).toBe("full");
  });
});
