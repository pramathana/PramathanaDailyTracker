import { greeting } from "./greeting";

describe("greeting", () => {
  it.each([
    [5, "Selamat pagi"],
    [11, "Selamat pagi"],
    [12, "Selamat siang"],
    [14, "Selamat siang"],
    [15, "Selamat sore"],
    [17, "Selamat sore"],
    [18, "Selamat malam"],
    [23, "Selamat malam"],
    [0, "Selamat malam"],
    [4, "Selamat malam"],
  ])("hour %i → %s", (h, expected) => {
    expect(greeting(h)).toBe(expected);
  });
});
