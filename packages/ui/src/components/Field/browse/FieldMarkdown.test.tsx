import { render, screen } from "@testing-library/react";
import FieldValue from "./FieldValue";
import FieldMarkdown from "./FieldMarkdown";
import type { Field } from "types/model";

const md: Field = { id: "notes", type: "markdown", label: "Notes" };

describe("markdown fields", () => {
  it("lists and cards: plain text", () => {
    render(<FieldValue fieldDef={md} value={"## Hello **world**"} />);
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("Browse: nothing w/o value", () => {
    const { container } = render(<FieldMarkdown value="" />);
    expect(container).toBeEmptyDOMElement();
  });
});
