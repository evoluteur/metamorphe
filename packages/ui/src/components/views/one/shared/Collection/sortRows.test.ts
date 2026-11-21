import { sortRows } from "./Collection";
import type { RecordData } from "types/model";

describe("sortRows", () => {
  const rows: RecordData[] = [
    { id: 1, name: "b", n: 10, c: { id: 1, name: "Zed" } },
    { id: 2, name: "A", n: 2, c: null },
    { id: 3, name: "c", n: null, c: { id: 2, name: "Amy" } },
  ];
  const ids = (r: RecordData[]) => r.map((x) => x.id);
  it("sorts text (case-insensitive) and numbers", () => {
    expect(ids(sortRows(rows, "name", "asc"))).toEqual([2, 1, 3]);
    expect(ids(sortRows(rows, "n", "desc"))).toEqual([1, 2, 3]);
  });
  it("sorts lov by name, empty values last", () => {
    expect(ids(sortRows(rows, "c", "asc"))).toEqual([3, 1, 2]);
  });
});
