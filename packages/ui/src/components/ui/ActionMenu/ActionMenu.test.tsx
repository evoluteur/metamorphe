import { fireEvent, render, screen } from "@testing-library/react";
import ActionMenu from "./ActionMenu";

describe("ActionMenu", () => {
  it("opens, runs an action and closes", () => {
    const onDup = vi.fn();
    render(
      <ActionMenu
        label="More actions"
        items={[
          { id: "dup", label: "Duplicate", onClick: onDup },
          { id: "del", label: "Delete", onClick: vi.fn(), danger: true },
        ]}
      />,
    );
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByLabelText("More actions"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onDup).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape", () => {
    render(
      <ActionMenu
        label="More actions"
        items={[{ id: "a", label: "A", onClick: vi.fn() }]}
      />,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
