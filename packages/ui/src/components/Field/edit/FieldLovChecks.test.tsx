import { fireEvent, render, screen } from "@testing-library/react";
import FieldLovChecks from "./FieldLovChecks";
import type { Field } from "types/model";

const genres = {
  id: "genres",
  type: "lov",
  label: "Genres",
  isArray: true,
  list: [
    { id: 1, text: "Drama" },
    { id: 2, text: "Sci-Fi" },
    { id: 3, text: "Thriller" },
  ],
} as Field;

describe("FieldLovChecks", () => {
  it("checks the values picked, and changes them (in the order of the list)", () => {
    const onChange = vi.fn();
    render(
      <FieldLovChecks
        fieldDef={genres}
        value={[{ id: 3, name: "Thriller" }]}
        onChange={onChange}
      />,
    );
    expect(screen.getByLabelText("Thriller")).toBeChecked();
    expect(screen.getByLabelText("Drama")).not.toBeChecked();
    fireEvent.click(screen.getByLabelText("Drama"));
    expect(onChange).toHaveBeenCalledWith({
      target: {
        id: "genres",
        value: [
          { id: 1, name: "Drama" },
          { id: 3, name: "Thriller" },
        ],
      },
    });
  });
});
