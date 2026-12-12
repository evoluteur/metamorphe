import { fireEvent, render, screen } from "@testing-library/react";
import TabbedGroups from "./TabbedGroups";
import type { LayoutPanel } from "types/model";

const groups: LayoutPanel[] = [
  { label: "Top", fields: ["a"], widths: {} },
  { type: "tab", label: "Main", fields: [], widths: {} },
  { label: "P1", fields: ["b"], widths: {} },
  { type: "tab", label: "More", fields: [], widths: {} },
  { label: "P2", fields: ["c"], widths: {} },
];
const renderPanel = (g: LayoutPanel, idx: number) => (
  <section key={idx} aria-label={g.label}>
    <input aria-label={"field " + g.fields[0]} />
  </section>
);

describe("TabbedGroups", () => {
  it("shows the panels in tabs (the first ones above them)", () => {
    render(<TabbedGroups groups={groups} renderPanel={renderPanel} />);
    expect(screen.getByRole("region", { name: "Top" })).toBeVisible();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Main", "More"]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("field b")).toBeVisible();
    expect(screen.getByLabelText("field c")).not.toBeVisible();
  });

  it("switches tabs (click, arrows), keeping the values of the others", () => {
    render(<TabbedGroups groups={groups} renderPanel={renderPanel} />);
    fireEvent.change(screen.getByLabelText("field b"), {
      target: { value: "kept" },
    });
    fireEvent.click(screen.getByRole("tab", { name: "More" }));
    expect(screen.getByLabelText("field c")).toBeVisible();
    expect(screen.getByLabelText("field b")).not.toBeVisible();
    expect(screen.getByLabelText("field b")).toHaveValue("kept");
    fireEvent.keyDown(screen.getByRole("tab", { name: "More" }), {
      key: "ArrowRight",
    });
    expect(screen.getByRole("tab", { name: "Main" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("shows the tab w/ a problem, flagged", () => {
    const { rerender } = render(
      <TabbedGroups groups={groups} renderPanel={renderPanel} />,
    );
    rerender(
      <TabbedGroups groups={groups} renderPanel={renderPanel} flagged={[4]} />,
    );
    const more = screen.getByRole("tab", { name: "More" });
    expect(more).toHaveAttribute("aria-selected", "true");
    expect(more).toHaveClass("flagged");
    // - the user can still go to another tab
    fireEvent.click(screen.getByRole("tab", { name: "Main" }));
    expect(screen.getByRole("tab", { name: "Main" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("shows only panels w/o tabs", () => {
    render(
      <TabbedGroups
        groups={[{ label: "P", fields: ["x"], widths: {} }]}
        renderPanel={renderPanel}
      />,
    );
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByLabelText("field x")).toBeVisible();
  });
});
