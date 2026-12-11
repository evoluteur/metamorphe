import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter as Router } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { i18n_filters as i18n } from "i18n/i18n";
import FiltersBar from "./FiltersBar";
import type { Field, Model } from "types/model";

const fields = [
  { id: "title", type: "text", label: "Title" },
  {
    id: "priority",
    type: "lov",
    label: "Priority",
    list: [
      { id: 1, text: "High" },
      { id: 2, text: "Low" },
    ],
  },
] as Field[];

const model = {
  id: "todo",
  name: "task",
  namePlural: "tasks",
  fields,
  fieldsH: { title: fields[0], priority: fields[1] },
} as unknown as Model;

const renderBar = (query = {}) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Router>
        <FiltersBar entity="todo" model={model} view="list" query={query} />
      </Router>
    </QueryClientProvider>,
  );

describe("FiltersBar tests", () => {
  it("shows the search box and no chips w/o filters", () => {
    renderBar();
    expect(screen.getByTestId("filtersbar")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.queryByText(i18n.clearAll)).not.toBeInTheDocument();
  });

  it("shows a chip per filter w/ readable values", () => {
    renderBar({ title: "ct.abc", priority: "in.1,2", search: "foo" });
    expect(screen.getByRole("searchbox")).toHaveValue("foo");
    expect(screen.getByText("High, Low", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("abc", { exact: false })).toBeInTheDocument();
    expect(screen.getByText(i18n.clearAll)).toBeInTheDocument();
  });

  it("opens the filter popup: fields, then values or a condition", () => {
    renderBar();
    fireEvent.click(screen.getByRole("button", { name: i18n.addFilter }));
    const popup = screen.getByTestId("filter-popup");
    // - first: the list field, its values as checkboxes
    expect(screen.getByRole("checkbox", { name: "High" })).toBeInTheDocument();
    // - and the advanced filter (w/o "is any of": the checkboxes),
    // - collapsed until opened
    const advanced = screen.getByRole("button", { name: i18n.advanced });
    expect(advanced).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("radiogroup", { name: i18n.operator }),
    ).toBeNull();
    fireEvent.click(advanced);
    expect(advanced).toHaveAttribute("aria-expanded", "true");
    // - a few conditions: option buttons, not a dropdown
    expect(screen.queryByRole("combobox", { name: i18n.operator })).toBeNull();
    const ops = screen.getAllByRole("radio").map((r) => r as HTMLInputElement);
    expect(ops.map((o) => o.value)).toEqual(["null", "nn"]);
    expect(ops[0]).toBeChecked();
    // - another field w/ many conditions (text): a dropdown
    fireEvent.click(screen.getByRole("button", { name: "Title" }));
    expect(
      screen.getByRole("combobox", { name: i18n.operator }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Priority" }));
    // - another field: a condition
    fireEvent.click(screen.getByRole("button", { name: "Title" }));
    expect(screen.getByTestId("filterform")).toBeInTheDocument();
    expect(screen.getByText(i18n.apply)).toBeDisabled();
    expect(popup).toBeInTheDocument();
    // - a second click on the button hides it
    fireEvent.click(screen.getByRole("button", { name: i18n.addFilter }));
    expect(screen.queryByTestId("filter-popup")).toBeNull();
  });

  it("opens the advanced filter of a list field when it is used", () => {
    renderBar({ priority: "null" });
    fireEvent.click(screen.getByRole("button", { name: i18n.addFilter }));
    expect(screen.getByRole("button", { name: i18n.advanced })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("radio", { name: i18n.null })).toBeChecked();
  });

  it("a click on a chip opens the popup on its field", () => {
    renderBar({ title: "ct.abc" });
    fireEvent.click(screen.getByText("abc", { exact: false }));
    expect(screen.getByRole("button", { name: "Title" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByDisplayValue("abc")).toBeInTheDocument();
    expect(screen.getByText(i18n.removeThis)).toBeInTheDocument();
  });
});

describe("FiltersBar: tag", () => {
  it("shows the tag of the records (from a click on a tag)", () => {
    renderBar({ _tag: "urgent" });
    expect(screen.getByText("urgent")).toBeInTheDocument();
    expect(screen.getByLabelText("Remove filter on Tag")).toBeInTheDocument();
    expect(screen.getByText(i18n.clearAll)).toBeInTheDocument();
  });
});
