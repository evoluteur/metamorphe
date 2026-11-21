import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter as Router } from "react-router-dom";

import EmptyState from "./EmptyState";
import type { Model } from "types/model";

describe("EmptyState tests", () => {
  const model = {
    id: "test",
    name: "test",
    namePlural: "tests",
    fields: [],
    fieldsH: {},
  } as Model;
  it("shows 'nothing yet' w/ no filters", async () => {
    render(
      <Router>
        <EmptyState model={model} />
      </Router>,
    );
    expect(screen.getByTestId("emptystate")).toHaveTextContent("No tests yet");
  });
  it("shows 'no match' and clears the filters", async () => {
    const onClear = vi.fn();
    render(
      <Router>
        <EmptyState model={model} hasFilters onClearFilters={onClear} />
      </Router>,
    );
    expect(screen.getByTestId("emptystate")).toHaveTextContent(
      "No tests match",
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onClear).toHaveBeenCalled();
  });
  it("compact: title only, no hint or button", async () => {
    render(
      <Router>
        <EmptyState model={model} compact />
      </Router>,
    );
    const el = screen.getByTestId("emptystate");
    expect(el).toHaveTextContent("No tests yet");
    expect(el).not.toHaveTextContent("Records you add");
    expect(screen.queryByRole("link")).toBeNull();
  });
});
