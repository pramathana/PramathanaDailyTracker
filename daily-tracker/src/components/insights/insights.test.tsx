import { render, screen } from "@testing-library/react";
import { TrendChart } from "./TrendChart";
import { Heatmap } from "./Heatmap";
import { NeedsAttention } from "./NeedsAttention";
import { EnergyLinkCard } from "./EnergyLinkCard";

describe("insights components", () => {
  it("TrendChart renders an accessible summary with the average", () => {
    render(<TrendChart points={[{ date: "2026-12-15", score: 40 }, { date: "2026-12-16", score: 80 }]} />);
    expect(screen.getByRole("img", { name: /rata-rata 60%/i })).toBeInTheDocument();
  });
  it("TrendChart does not crash with a single point", () => {
    render(<TrendChart points={[{ date: "2026-12-16", score: 0 }]} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
  it("Heatmap renders one cell per day with an accessible label", () => {
    render(<Heatmap cells={[{ date: "2026-12-15", score: 70 }, { date: "2026-12-16", score: null }]} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByLabelText("Selasa, 15 Desember 2026: 70%")).toBeInTheDocument();
    expect(screen.getByLabelText("Rabu, 16 Desember 2026: tidak ada data")).toBeInTheDocument();
  });
  it("NeedsAttention lists names, or an all-clear message", () => {
    const { rerender } = render(<NeedsAttention items={[{ id: "1", name: "Gym", streak: 5, unit: "hari" }]} />);
    expect(screen.getByText(/Gym/)).toBeInTheDocument();
    rerender(<NeedsAttention items={[]} />);
    expect(screen.getByText(/Semua aman/)).toBeInTheDocument();
  });
  it("TrendChart menyebut belum ada data, bukan rata-rata 0%", () => {
    render(<TrendChart title="Tren" points={[{ date: "2026-12-15", score: null }, { date: "2026-12-16", score: null }]} />);
    expect(screen.getByRole("img", { name: "Tren: belum ada data" })).toBeInTheDocument();
  });
  it("EnergyLinkCard tidak menyimpulkan apa pun bila data kurang atau selisihnya tipis", () => {
    const { rerender } = render(<EnergyLinkCard link={null} />);
    expect(screen.getByText(/minimal 3 hari/)).toBeInTheDocument();
    rerender(<EnergyLinkCard link={{ high: { days: 4, score: 70 }, low: { days: 3, score: 68 } }} />);
    expect(screen.getByText(/hampir sama/)).toBeInTheDocument();
  });
});
