import { fireEvent, render, screen } from "@testing-library/react";
import MultiSelect from "./MultiSelect";

const options = [
  { id: 1, text: "Home" },
  { id: 2, text: "Work" },
  { id: 3, text: "Fun" },
];

describe("MultiSelect", () => {
  it("shows the selection on the button", () => {
    render(
      <MultiSelect
        label="Category"
        options={options}
        value={["2"]}
        onChange={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Category: Work/ }),
    ).toBeInTheDocument();
  });

  it("selects and unselects values", () => {
    const onChange = vi.fn();
    render(
      <MultiSelect
        label="Category"
        options={options}
        value={["2"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Category/ }));
    fireEvent.click(screen.getByLabelText("Home"));
    expect(onChange).toHaveBeenLastCalledWith(["2", "1"]);
    fireEvent.click(screen.getByLabelText("Work"));
    expect(onChange).toHaveBeenLastCalledWith([]);
    fireEvent.click(screen.getByText("Clear"));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("closes on Escape", () => {
    render(
      <MultiSelect
        label="Category"
        options={options}
        value={[]}
        onChange={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Category/ }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
