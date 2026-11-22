import { describe, expect, it } from "vitest";
import { massOps, opHasValue, updatableFields, valueKind } from "./massUpdate";
import type { Field } from "types/model";

const f = (o: Partial<Field>) => ({ id: "x", label: "X", ...o }) as Field;

describe("massUpdate", () => {
  it("offers text transformations, and clear if not required", () => {
    expect(massOps(f({ type: "text" }))).toContain("clear");
    expect(massOps(f({ type: "text", required: true }))).not.toContain("clear");
    expect(massOps(f({ type: "text" }))).toContain("capitalize");
  });
  it("offers arithmetic on numbers and days on dates", () => {
    expect(massOps(f({ type: "integer" }))).toContain("multiply");
    expect(massOps(f({ type: "date" }))).toContain("shiftDays");
    expect(massOps(f({ type: "boolean" }))).toEqual(["set", "toggle"]);
  });
  it("skips fields which can't be changed", () => {
    const fs = [
      f({ id: "a", type: "text" }),
      f({ id: "b", type: "json" }),
      f({ id: "c", type: "text", readOnly: true }),
    ];
    expect(updatableFields(fs).map((x) => x.id)).toEqual(["a"]);
  });
  it("knows which operations need a value", () => {
    expect(opHasValue("upper")).toBe(false);
    expect(opHasValue("prefix")).toBe(true);
    expect(valueKind(f({ type: "lov" }), "set")).toBe("lov");
    expect(valueKind(f({ type: "date" }), "shiftDays")).toBe("days");
  });
});
