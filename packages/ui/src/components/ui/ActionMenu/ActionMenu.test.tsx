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

  it("has separators between the items", () => {
    render(
      <ActionMenu
        label="More actions"
        items={[
          { id: "a", label: "A", onClick: vi.fn() },
          { id: "b", label: "B", onClick: vi.fn() },
          { id: "c", label: "C", onClick: vi.fn() },
        ]}
      />,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    expect(screen.getAllByRole("separator")).toHaveLength(2);
  });

  it("has no separator between items of the same group", () => {
    render(
      <ActionMenu
        label="More actions"
        items={[
          { id: "a", label: "A", onClick: vi.fn() },
          { id: "b", label: "B", onClick: vi.fn(), group: "g" },
          { id: "c", label: "C", onClick: vi.fn(), group: "g" },
          { id: "d", label: "D", onClick: vi.fn() },
        ]}
      />,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    expect(screen.getAllByRole("separator")).toHaveLength(2);
  });
});
