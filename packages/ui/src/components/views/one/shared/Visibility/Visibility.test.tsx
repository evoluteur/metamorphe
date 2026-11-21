import { render, screen, fireEvent } from "@testing-library/react";
import Visibility from "./Visibility";

describe("Visibility", () => {
  it("shows a badge in Browse", () => {
    render(<Visibility value="managed" />);
    expect(screen.getByTestId("visibility")).toHaveTextContent("Managed");
  });

  it("lets the owner change it in Edit", () => {
    const onChange = vi.fn();
    render(
      <Visibility value="private" editable canChange onChange={onChange} />,
    );
    fireEvent.change(screen.getByLabelText("Visibility"), {
      target: { value: "public" },
    });
    expect(onChange).toHaveBeenCalledWith("public");
  });

  it("is read-only for others", () => {
    render(<Visibility value="public" editable canChange={false} />);
    expect(screen.getByLabelText("Visibility")).toBeDisabled();
    expect(screen.getByTestId("visibility")).toHaveTextContent(
      "Only the owner",
    );
  });
});
