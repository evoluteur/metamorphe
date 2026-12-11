import {
  integerString,
  decimalString,
  moneyString,
  capitalize,
  cutText,
  xItemsCount,
  jsonString,
} from "./format";

test("check Integer formatting", () => {
  expect(integerString(-1000)).toEqual("-1,000");
  expect(integerString(-10)).toEqual("-10");
  expect(integerString(0)).toEqual("0");
  expect(integerString(1)).toEqual("1");
  expect(integerString(10)).toEqual("10");
  expect(integerString(1000)).toEqual("1,000");
});

test("check Decimal formatting", () => {
  expect(decimalString(-1.2)).toEqual("-1.20");
  expect(decimalString(-1.124)).toEqual("-1.12");
  expect(decimalString(-1.125)).toEqual("-1.13");
  expect(decimalString(-1.126)).toEqual("-1.13");
  expect(decimalString(0)).toEqual("0.00");
  expect(decimalString(1.1)).toEqual("1.10");
  expect(decimalString(1.12)).toEqual("1.12");
  expect(decimalString(1.124)).toEqual("1.12");
  expect(decimalString(1.125)).toEqual("1.13");
  expect(decimalString(1.126)).toEqual("1.13");
  expect(decimalString(10)).toEqual("10.00");
  expect(decimalString(101.5)).toEqual("101.50");
  expect(decimalString(1000)).toEqual("1,000.00");
});

test("check Money formatting", () => {
  expect(moneyString(-1.2)).toEqual("-$1.20");
  expect(moneyString(-1.124)).toEqual("-$1.12");
  expect(moneyString(-1.125)).toEqual("-$1.13");
  expect(moneyString(-1.126)).toEqual("-$1.13");
  expect(moneyString(0)).toEqual("$0.00");
  expect(moneyString(1.1)).toEqual("$1.10");
  expect(moneyString(1.12)).toEqual("$1.12");
  expect(moneyString(1.124)).toEqual("$1.12");
  expect(moneyString(1.125)).toEqual("$1.13");
  expect(moneyString(1.126)).toEqual("$1.13");
  expect(moneyString(10)).toEqual("$10.00");
  expect(moneyString(101.5)).toEqual("$101.50");
  expect(moneyString(1000)).toEqual("$1,000.00");
});

test("check capitalize", () => {
  expect(capitalize("aaa")).toEqual("Aaa");
  expect(capitalize("aaa bb")).toEqual("Aaa bb");
  expect(capitalize("Aaa")).toEqual("Aaa");
});

test("check xItemsCount", () => {
  expect(xItemsCount(0, "a", "as")).toEqual("No as");
  expect(xItemsCount(1, "a", "as")).toEqual("1 a");
  expect(xItemsCount(2, "a", "as")).toEqual("2 as");
});

test("check jsonString (JSON5)", () => {
  expect(jsonString({ a: 1, "b-c": "x" })).toEqual(
    '{\n  a: 1,\n  "b-c": "x",\n}',
  );
  expect(jsonString("{ a: ")).toEqual("{ a: ");
  expect(jsonString(null)).toEqual("");
});

describe("cutText", () => {
  it("keeps short text", () => {
    expect(cutText("hello world", 20)).toBe("hello world");
    expect(cutText("a long text", 0)).toBe("a long text");
  });
  it("cuts long text at a word, w/ …", () => {
    expect(cutText("the quick brown fox jumps", 15)).toBe("the quick brown…");
    expect(cutText("the quick brown fox jumps", 12)).toBe("the quick…");
  });
  it("cuts inside a very long word", () => {
    expect(cutText("a supercalifragilistic", 10)).toBe("a supercal…");
  });
});
