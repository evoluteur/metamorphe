import {
  clampWidth,
  layoutChanges,
  layoutOf,
  moveGraph,
} from "./dashboardLayout";

const rows = [
  { id: 1, position: 1, width: 1 },
  { id: 2, position: 2, width: 2 },
  { id: 3, position: 3 },
];

describe("dashboard layout", () => {
  it("reads the order and widths of the graphs", () => {
    expect(layoutOf(rows)).toEqual({
      order: ["1", "2", "3"],
      widths: { "1": 1, "2": 2, "3": 1 },
    });
  });

  it("moves a graph before another one, or last", () => {
    const order = ["1", "2", "3"];
    expect(moveGraph(order, "3", 0)).toEqual(["3", "1", "2"]);
    expect(moveGraph(order, "1", 2)).toEqual(["2", "1", "3"]);
    expect(moveGraph(order, "1", 3)).toEqual(["2", "3", "1"]);
    expect(moveGraph(order, "2", 2)).toEqual(order);
    expect(moveGraph(order, "9", 0)).toEqual(order);
  });

  it("keeps the widths between 1 and the number of columns", () => {
    expect(clampWidth(0.2, 3)).toBe(1);
    expect(clampWidth(2.6, 3)).toBe(3);
    expect(clampWidth(7, 3)).toBe(3);
  });

  it("gives the changes to save (positions and widths)", () => {
    const layout = layoutOf(rows);
    expect(layoutChanges(rows, layout)).toEqual({});
    expect(
      layoutChanges(rows, {
        order: ["3", "1", "2"],
        widths: { ...layout.widths, "1": 2 },
      }),
    ).toEqual({
      "3": { position: 1 },
      "1": { position: 2, width: 2 },
      "2": { position: 3 },
    });
  });
});
