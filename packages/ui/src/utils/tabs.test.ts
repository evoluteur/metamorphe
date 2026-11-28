import { isTab, splitTabs } from "./tabs";

describe("tabs of the groups", () => {
  it("finds the tabs", () => {
    expect(isTab({ type: "tab" })).toBe(true);
    expect(isTab({ type: "panel" })).toBe(false);
    expect(isTab({})).toBe(false);
  });

  it("puts the panels in the tab before them (the first ones above)", () => {
    const groups = [
      { type: "panel" },
      { type: "tab" },
      { type: "panel" },
      { type: "panel" },
      { type: "tab" }, // - no panels: not shown
      { type: "tab" },
      {},
    ];
    expect(splitTabs(groups)).toEqual({
      before: [0],
      tabs: [
        { index: 1, panels: [2, 3] },
        { index: 5, panels: [6] },
      ],
    });
  });

  it("has no tabs w/o groups of type tab", () => {
    expect(splitTabs([{ type: "panel" }, {}])).toEqual({
      before: [0, 1],
      tabs: [],
    });
  });
});
