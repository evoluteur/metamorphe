import { render, screen, fireEvent } from "@testing-library/react";
import Visibility from "./Visibility";

describe("Visibility", () => {
  it("shows a pill in Browse", () => {
    render(<Visibility value="managed" />);
    expect(screen.getByTestId("visibility")).toHaveTextContent("Team");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("Edit: the pill opens a dropdown w/ the other values", () => {
    const onChange = vi.fn();
    render(
      <Visibility value="private" editable canChange onChange={onChange} />,
    );
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByLabelText("Change who can see it"));
    const items = screen.getAllByRole("menuitem");
    expect(items.map((i) => i.textContent)).toEqual([
      expect.stringContaining("Team"),
      expect.stringContaining("Public"),
    ]);
    // - each value explained
    expect(items[0]).toHaveTextContent("editors");
    fireEvent.click(items[1]);
    expect(onChange).toHaveBeenCalledWith("public");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes the dropdown w/ Escape", () => {
    render(<Visibility value="public" editable canChange />);
    fireEvent.click(screen.getByText("Public"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("is a plain pill for others", () => {
    render(<Visibility value="public" editable canChange={false} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Public").closest("span")).toHaveAttribute(
      "title",
      expect.stringContaining("Only the owner"),
    );
  });
});
