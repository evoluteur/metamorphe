import { render, screen, fireEvent } from "@testing-library/react";
import Visibility from "./Visibility";

describe("Visibility", () => {
  it("shows a badge in Browse", () => {
    render(<Visibility value="managed" />);
    expect(screen.getByTestId("visibility")).toHaveTextContent("Managed");
  });

  it("explains each choice in a tooltip", () => {
    render(<Visibility value="private" editable canChange />);
    expect(screen.getByRole("radio", { name: "Managed" })).toHaveAttribute(
      "title",
      expect.stringContaining("editors"),
    );
  });

  it("lets the owner change it in Edit", () => {
    const onChange = vi.fn();
    render(
      <Visibility value="private" editable canChange onChange={onChange} />,
    );
    expect(screen.getByRole("radio", { name: "Private" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Public" }));
    expect(onChange).toHaveBeenCalledWith("public");
  });

  it("is read-only for others", () => {
    render(<Visibility value="public" editable canChange={false} />);
    expect(screen.getByRole("radio", { name: "Private" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "Public" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Public" })).toHaveAttribute(
      "title",
      expect.stringContaining("Only the owner"),
    );
  });
});
