import { dayScore } from "./score";
import { currentStreak, daysWithout } from "./streak";
import { areaScores } from "./lifeBalance";
import { localDateKey } from "./dates";

describe("dayScore", () => {
  it("returns 0 for empty list (not NaN)", () => {
    expect(dayScore([])).toBe(0);
  });
  it("weights items", () => {
    expect(dayScore([{ done: true, weight: 3 }, { done: false, weight: 1 }])).toBe(75);
  });
  it("returns 0 when total weight is 0", () => {
    expect(dayScore([{ done: true, weight: 0 }])).toBe(0);
  });
});

describe("localDateKey", () => {
  it("uses the user's timezone, not UTC", () => {
    expect(localDateKey(new Date("2026-01-01T17:30:00Z"), "Asia/Jakarta")).toBe("2026-01-02");
    expect(localDateKey(new Date("2026-01-01T16:30:00Z"), "Asia/Jakarta")).toBe("2026-01-01");
  });
});

describe("currentStreak daily", () => {
  const daily = { type: "daily" } as const;
  it("counts consecutive days up to yesterday when today is not done", () => {
    expect(currentStreak(["2026-12-13", "2026-12-14", "2026-12-15"], "2026-12-16", daily)).toBe(3);
  });
  it("includes today when done", () => {
    expect(currentStreak(["2026-12-14", "2026-12-15", "2026-12-16"], "2026-12-16", daily)).toBe(3);
  });
  it("breaks when one full day is missed", () => {
    expect(currentStreak(["2026-12-13", "2026-12-14"], "2026-12-16", daily)).toBe(0);
  });
  it("ignores duplicate dates", () => {
    expect(currentStreak(["2026-12-15", "2026-12-15"], "2026-12-16", daily)).toBe(1);
  });
});

describe("currentStreak weekly", () => {
  const weekly = { type: "weekly", perWeek: 3 } as const;
  it("counts the current week when target is met", () => {
    // 2026-12-14 is Monday
    expect(currentStreak(["2026-12-14", "2026-12-15", "2026-12-16"], "2026-12-16", weekly)).toBe(1);
  });
  it("does not break the streak for a current week still in progress", () => {
    const last = ["2026-12-07", "2026-12-08", "2026-12-09"]; // previous week met
    expect(currentStreak([...last, "2026-12-14"], "2026-12-16", weekly)).toBe(1);
  });
  it("breaks when a finished week missed the target", () => {
    expect(currentStreak(["2026-12-07"], "2026-12-16", weekly)).toBe(0);
  });
});

describe("daysWithout", () => {
  it("counts days since start", () => {
    expect(daysWithout("2026-12-10", "2026-12-16")).toBe(6);
  });
  it("never negative", () => {
    expect(daysWithout("2026-12-20", "2026-12-16")).toBe(0);
  });
});

describe("areaScores", () => {
  it("averages goals and habits per area; empty area is 0", () => {
    const r = areaScores(
      [{ areaId: "a", progress: 50 }],
      [{ areaId: "a", rate7d: 100 }, { areaId: "b", rate7d: 40 }],
    );
    expect(r.a).toBe(75);
    expect(r.b).toBe(40);
    expect(r.c).toBeUndefined();
  });
});
