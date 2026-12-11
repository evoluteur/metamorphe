import { fireEvent, render, screen } from "@testing-library/react";
import SelectionBar from "./SelectionBar";

const renderBar = (on: boolean | null, onToggle = vi.fn()) =>
  render(
    <SelectionBar
      count={2}
      handpick={null}
      onDelete={() => {}}
      onClear={() => {}}
      favorite={on === null ? null : { on, pending: false, onToggle }}
    />,
  );

describe("SelectionBar", () => {
  it("has no star w/o favorites", () => {
    renderBar(null);
    expect(screen.queryByRole("button", { name: /favorites/ })).toBeNull();
  });

  it("adds the rows to the favorites", () => {
    const onToggle = vi.fn();
    renderBar(false, onToggle);
    const star = screen.getByRole("button", { name: "Add to favorites" });
    expect(star).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(star);
    expect(onToggle).toHaveBeenCalled();
  });

  it("removes them when they all are favorites", () => {
    renderBar(true);
    expect(
      screen.getByRole("button", { name: "Remove from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
