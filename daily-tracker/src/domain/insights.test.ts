import { trend, atRiskHabits, heatmapCells, buildDailyScores } from "./insights";

const T = "2026-12-16";

describe("trend", () => {
  it("returns exactly 7 points for 7 days; missing days are 0", () => {
    const r = trend([{ date: "2026-12-16", score: 80 }, { date: "2026-12-14", score: 50 }], 7, T);
    expect(r).toHaveLength(7);
    expect(r[0].date).toBe("2026-12-10");
    expect(r[6]).toEqual({ date: "2026-12-16", score: 80 });
    expect(r.find((p) => p.date === "2026-12-11")!.score).toBe(0);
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
