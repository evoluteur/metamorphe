import { colsPercent, toCols } from "./width";

describe("width of fields and panels (1 to 12)", () => {
  it("reads widths in columns", () => {
    expect(toCols(6)).toBe(6);
    expect(toCols("4")).toBe(4);
    expect(toCols(undefined)).toBe(12);
    expect(toCols(0)).toBe(12);
    expect(toCols(20)).toBe(2);
  });
  it("converts older widths in % (more than 12)", () => {
    expect(toCols(50)).toBe(6);
    expect(toCols(33)).toBe(4);
    expect(toCols(100)).toBe(12);
  });
  it("gives the CSS width", () => {
    expect(colsPercent(6)).toBe("50%");
    expect(colsPercent(4)).toBe("33.333%");
    expect(colsPercent(undefined)).toBe("100%");
  });
});
