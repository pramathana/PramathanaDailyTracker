import { render, screen } from "@testing-library/react";
import { TrendChart } from "./TrendChart";
import { Heatmap } from "./Heatmap";
import { NeedsAttention } from "./NeedsAttention";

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
    expect(screen.getByLabelText("2026-12-15: 70%")).toBeInTheDocument();
    expect(screen.getByLabelText("2026-12-16: tidak ada data")).toBeInTheDocument();
  });
  it("NeedsAttention lists names, or an all-clear message", () => {
    const { rerender } = render(<NeedsAttention items={[{ id: "1", name: "Gym", streak: 5 }]} />);
    expect(screen.getByText(/Gym/)).toBeInTheDocument();
    rerender(<NeedsAttention items={[]} />);
    expect(screen.getByText(/Semua aman/)).toBeInTheDocument();
  });
});
