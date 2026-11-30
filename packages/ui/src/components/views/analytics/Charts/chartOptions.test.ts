import { integerAxis } from "./chartOptions";

describe("integerAxis", () => {
  it("ticks at each integer for small counts", () => {
    expect(integerAxis([2, 7, 2, 5, 5])).toEqual({
      tickValues: [0, 1, 2, 3, 4, 5, 6, 7],
      max: 7,
    });
  });
  it("ticks at a nice step for large counts", () => {
    expect(integerAxis([72, 173, 14])).toEqual({
      tickValues: [0, 50, 100, 150, 200],
      max: 200,
    });
    expect(integerAxis([18])?.tickValues).toEqual([0, 5, 10, 15, 20]);
  });
  it("is null w/ decimals (default ticks)", () => {
    expect(integerAxis([1.5, 3])).toBeNull();
  });
});
