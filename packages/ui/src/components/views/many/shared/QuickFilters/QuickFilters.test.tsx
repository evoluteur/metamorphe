import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel } from "utils/moMa";
import QuickFilters, {
  quickFilterFields,
  selectedValues,
  setSelectedValues,
} from "./QuickFilters";
import type { Model } from "types/model";

const todo = () => getModel("todo") as Model;

describe("QuickFilters", () => {
  it("has a dropdown for each list field", () => {
    const ids = quickFilterFields(todo()).map((f) => f.id);
    expect(ids).toContain("category");
    expect(ids).toContain("priority");
    expect(ids).not.toContain("title");
  });

  it("reads and writes the selected values in the query", () => {
    expect(selectedValues({ category: "in.1,3" }, "category")).toEqual([
      "1",
      "3",
    ]);
    expect(selectedValues({ category: "null" }, "category")).toEqual([]);
    // - one value, or eq (urls written by hand or by the chat)
    expect(selectedValues({ category: "2" }, "category")).toEqual(["2"]);
    expect(selectedValues({ category: "eq.2" }, "category")).toEqual(["2"]);
    expect(setSelectedValues({ page: 2 }, "category", ["2"])).toEqual({
      category: "in.2",
    });
    expect(setSelectedValues({ category: "in.2" }, "category", [])).toEqual({});
  });

  it("changes the filters of the list", () => {
    const onChange = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <QuickFilters
          entity="todo"
          model={todo()}
          query={{}}
          onChange={onChange}
        />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Category/ }));
    fireEvent.click(screen.getByLabelText("Work"));
    expect(onChange).toHaveBeenCalledWith({ category: "in.2" });
  });
});
