import { clampProgress, moveItem, MAX_GOALS_PER_YEAR } from "./goals";

describe("goals domain", () => {
  it("clamps progress to [0, target]", () => {
    expect(clampProgress(150, 100)).toBe(100);
    expect(clampProgress(-3, 100)).toBe(0);
    expect(clampProgress(40, 100)).toBe(40);
    expect(clampProgress(Number.NaN, 100)).toBe(0);
  });
  it("moves an id up or down, staying inside bounds", () => {
    expect(moveItem(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(moveItem(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moveItem(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  });
  it("limit is 10", () => expect(MAX_GOALS_PER_YEAR).toBe(10));
});
