import { trend, atRiskHabits, heatmapCells, buildDailyScores } from "./insights";

const T = "2026-12-16";

describe("trend", () => {
  it("returns exactly 7 points for 7 days; hari tanpa data null", () => {
    const r = trend([{ date: "2026-12-16", score: 80 }, { date: "2026-12-14", score: 50 }], 7, T);
    expect(r).toHaveLength(7);
    expect(r[0].date).toBe("2026-12-10");
    expect(r[6]).toEqual({ date: "2026-12-16", score: 80 });
    expect(r.find((p) => p.date === "2026-12-11")!.score).toBeNull();
  });
  it("30 days gives 30 points", () => expect(trend([], 30, T)).toHaveLength(30));
});

describe("atRiskHabits", () => {
  const daily = { type: "daily" } as const;
  it("includes only streak>=3 habits not yet done today", () => {
    const r = atRiskHabits(
      [
        { id: "a", doneDates: ["2026-12-13", "2026-12-14", "2026-12-15"], cadence: daily },
        { id: "b", doneDates: ["2026-12-14", "2026-12-15", "2026-12-16"], cadence: daily },
        { id: "c", doneDates: ["2026-12-15"], cadence: daily },
      ],
      T,
    );
    expect(r).toEqual(["a"]);
  });
});

describe("heatmapCells", () => {
  it("is weeks*7 cells, Monday-aligned, null for days without data", () => {
    const cells = heatmapCells([{ date: T, score: 70 }], 4, T);
    expect(cells).toHaveLength(28);
    expect(cells[0].date).toBe("2026-11-23"); // Monday 3 weeks before this week's Monday
    expect(cells.find((c) => c.date === T)!.score).toBe(70);
    expect(cells.find((c) => c.date === "2026-11-24")!.score).toBeNull();
  });
});

describe("buildDailyScores", () => {
  it("combines tasks and active daily habits; ignores logs of unknown habits", () => {
    const r = buildDailyScores(
      ["2026-12-15", "2026-12-16"],
      [{ date: "2026-12-16", done: true, weight: 1 }],
      [{ id: "h1", kind: "check", cadence: "daily", target: 1, startDate: "2026-12-16" }],
      [
        { habit_id: "h1", date: "2026-12-16", value: 0 },
        { habit_id: "deleted", date: "2026-12-15", value: 5 },
      ],
    );
    expect(r).toEqual([
      { date: "2026-12-15", score: 0 },
      { date: "2026-12-16", score: 50 },
    ]);
  });
});

describe("atRiskHabits weekly", () => {
  const weekly = { type: "weekly", perWeek: 2 } as const;
  const prev = ["2026-12-01", "2026-12-02", "2026-12-08", "2026-12-09", "2026-12-14"]; // 2 completed weeks + 1 this week
  it("is not at risk once this week's target is met", () => {
    const r = atRiskHabits([{ id: "w", doneDates: [...prev, "2026-12-15"], cadence: weekly }], "2026-12-16");
    expect(r).toEqual([]);
  });
  it("is at risk when a 3-week streak exists but this week's target is not yet met", () => {
    const r = atRiskHabits([{ id: "w", doneDates: ["2026-11-23", "2026-11-24", "2026-11-30", "2026-12-01", "2026-12-07", "2026-12-08"], cadence: weekly }], "2026-12-16");
    expect(r).toEqual(["w"]);
  });
});
