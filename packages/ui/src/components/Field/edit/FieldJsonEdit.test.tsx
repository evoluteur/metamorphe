import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FieldJsonEdit from "./FieldJsonEdit";
import type { Field } from "types/model";

// - jsdom has no layout: CodeMirror needs these to measure text
Range.prototype.getClientRects = () =>
  ({
    length: 0,
    item: () => null,
    [Symbol.iterator]: [][Symbol.iterator],
  }) as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () =>
  ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }) as DOMRect;

const plain: Field = { id: "data", label: "Data", type: "json" };
const withSchema: Field = {
  ...plain,
  schema: { type: "object", properties: { color: { type: "string" } } },
};

const renderEdit = (f: Field, value: unknown) =>
  render(
    <MemoryRouter>
      <FieldJsonEdit fieldDef={f} value={value} onChange={vi.fn()} />
    </MemoryRouter>,
  );

describe("FieldJsonEdit", () => {
  it("edits JSON in the code editor", async () => {
    renderEdit(plain, { a: 1 });
    expect(
      await screen.findByTestId("code-editor", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("w/ a schema: form by default, toggle to JSON", async () => {
    renderEdit(withSchema, { color: "red" });
    expect(screen.getByTestId("json-form")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "JSON" }));
    expect(
      await screen.findByTestId("code-editor", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("json-form")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Form" }));
    expect(screen.getByTestId("json-form")).toBeInTheDocument();
  });

  it("w/ invalid JSON: no form until fixed", async () => {
    renderEdit(withSchema, "{ color: ");
    expect(
      await screen.findByTestId("code-editor", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Form" })).toBeDisabled();
  });

  it("accepts JSON5", () => {
    renderEdit(withSchema, "{ color: 'red', }");
    expect(screen.getByDisplayValue("red")).toBeInTheDocument();
  });
});
