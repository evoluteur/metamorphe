import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FieldJsonForm from "./FieldJsonForm";
import type { Field } from "types/model";

const fieldDef: Field = {
  id: "specs",
  label: "Specs",
  type: "json",
  schema: {
    type: "object",
    properties: {
      color: { type: "string" },
      count: { type: "integer" },
      address: {
        type: "object",
        properties: { city: { type: "string" } },
      },
    },
  },
};

const renderForm = (value: unknown, readOnly = false) => {
  const onChange = vi.fn();
  render(
    <MemoryRouter>
      <FieldJsonForm
        fieldDef={fieldDef}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
      />
    </MemoryRouter>,
  );
  return onChange;
};

describe("FieldJsonForm", () => {
  it("has a field per property of the schema, nested forms for objects", () => {
    renderForm({ color: "red", address: { city: "Paris" } });
    expect(screen.getByText("Color")).toBeInTheDocument();
    expect(screen.getByText("Count")).toBeInTheDocument();
    expect(screen.getByText("City")).toBeInTheDocument();
    expect(screen.getAllByTestId("json-form")).toHaveLength(2);
    expect(screen.getByDisplayValue("Paris")).toBeInTheDocument();
  });

  it("changes the JSON value", () => {
    const onChange = renderForm('{"color":"red"}');
    fireEvent.change(screen.getByDisplayValue("red"), {
      target: { value: "blue" },
    });
    expect(onChange).toHaveBeenLastCalledWith({
      target: { id: "specs", value: { color: "blue" } },
    });
  });

  it("changes nested objects", () => {
    const onChange = renderForm({ address: { city: "Paris" } });
    fireEvent.change(screen.getByDisplayValue("Paris"), {
      target: { value: "Lyon" },
    });
    expect(onChange).toHaveBeenLastCalledWith({
      target: { id: "specs", value: { address: { city: "Lyon" } } },
    });
  });

  it("is read only in Browse", () => {
    renderForm({ color: "red" }, true);
    expect(screen.getByText("red")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
