import { render, screen, fireEvent } from "@testing-library/react";
import { validateField } from "utils/validation";
import { recordToRest } from "dao/mapping";
import { fieldOperators } from "utils/advancedFilter";
import { updatableFields } from "utils/massUpdate";
import { fieldIsArray } from "utils/dico";
import FieldValue from "components/Field/browse/FieldValue";
import FieldArrayEdit from "components/Field/edit/FieldArrayEdit";
import type { Field, Model } from "types/model";

const tags: Field = {
  id: "tags",
  type: "text",
  label: "Tags",
  isArray: true,
  maxLength: 5,
};
const scores: Field = {
  id: "scores",
  type: "integer",
  label: "Scores",
  isArray: true,
  max: 10,
};

describe("isArray", () => {
  it("only for some types", () => {
    expect(fieldIsArray(tags)).toBe(true);
    expect(fieldIsArray({ ...tags, type: "boolean" })).toBe(false);
  });

  it("validates each value", () => {
    expect(validateField(tags, ["abc", "de"])).toBe("");
    expect(validateField(tags, ["toolong"])).not.toBe("");
    expect(validateField(scores, [1, 11])).not.toBe("");
    expect(validateField({ ...tags, required: true }, [""])).not.toBe("");
  });

  it("sends a list w/o empty values (or null)", () => {
    const m = { fields: [tags, scores] } as Model;
    expect(recordToRest(m, { tags: ["a", "", "b"], scores: [] })).toEqual({
      tags: ["a", "b"],
      scores: null,
    });
  });

  it("has its own filters, no mass update", () => {
    expect(fieldOperators(tags)).toContain("eq");
    expect(fieldOperators(scores)).not.toContain("gt");
    expect(updatableFields([tags])).toEqual([]);
  });

  it("shows each value", () => {
    render(<FieldValue fieldDef={tags} value={["red", "blue"]} />);
    expect(screen.getByText("red")).toBeInTheDocument();
    expect(screen.getByText("blue")).toBeInTheDocument();
  });

  it("edits the list", () => {
    const onChange = vi.fn();
    render(
      <FieldArrayEdit fieldDef={tags} value={["red"]} onChange={onChange} />,
    );
    fireEvent.change(screen.getByDisplayValue("red"), {
      target: { value: "green" },
    });
    expect(onChange).toHaveBeenLastCalledWith({
      target: { id: "tags", value: ["green"] },
    });
    fireEvent.click(screen.getByText("Add"));
    expect(onChange).toHaveBeenLastCalledWith({
      target: { id: "tags", value: ["red", ""] },
    });
    fireEvent.click(screen.getByLabelText("Remove value"));
    expect(onChange).toHaveBeenLastCalledWith({
      target: { id: "tags", value: [] },
    });
  });
});
