import { doneDates, weekDates, rate7d } from "./habits";

describe("doneDates", () => {
  it("keeps only dates where value >= target", () => {
    expect(doneDates([{ date: "d1", value: 2 }, { date: "d2", value: 3 }, { date: "d3", value: 0 }], 3)).toEqual(["d2"]);
  });
});

describe("weekDates", () => {
  it("returns Monday..Sunday containing the date", () => {
    expect(weekDates("2026-12-16")).toEqual([
      "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20",
    ]);
  });
});

describe("rate7d", () => {
  it("is done days in the last 7 days / 7 as a percentage", () => {
    const done = ["2026-12-16", "2026-12-15", "2026-12-14", "2026-12-01"];
    expect(rate7d(done, "2026-12-16")).toBe(43);
  });
  it("is 0 with no logs", () => {
    expect(rate7d([], "2026-12-16")).toBe(0);
  });
});
