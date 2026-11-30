import { addMonths, monthGrid, monthOf, recordsByDay } from "./calendarGrid";

describe("calendarGrid", () => {
  it("takes the month from the url, else the current one", () => {
    expect(monthOf("2026-11")).toBe("2026-11");
    expect(monthOf("2026-13")).toMatch(/^\d{4}-\d{2}$/);
    expect(monthOf(undefined)).toMatch(/^\d{4}-\d{2}$/);
  });

  it("goes to the month before or after (over the years)", () => {
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
  });

  it("shows whole weeks, Sunday to Saturday", () => {
    // - November 2026: Sunday 1st to Monday 30th
    const g = monthGrid("2026-11");
    expect(g.start).toBe("2026-11-01");
    expect(g.end).toBe("2026-12-06");
    expect(g.weeks).toHaveLength(5);
    expect(g.weeks[4]).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    // - February 2026 starts on a Sunday and has 4 weeks
    expect(monthGrid("2026-02").weeks).toHaveLength(4);
  });

  it("puts the records in their day", () => {
    const by = recordsByDay(
      [
        { id: 1, duedate: "2026-11-30" },
        { id: 2, duedate: "2026-11-30" },
        { id: 3, duedate: null },
      ],
      "duedate",
    );
    expect(Object.keys(by)).toEqual(["2026-11-30"]);
    expect(by["2026-11-30"].map((r) => r.id)).toEqual([1, 2]);
  });
});
