import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel } from "utils/moMa";
import NetworkFilters from "./NetworkFilters";
import type { Model } from "types/model";

const renderFilters = (params: Record<string, string>) => {
  const onChange = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NetworkFilters
        models={[getModel("todo") as Model]}
        params={params}
        onChange={onChange}
      />
    </QueryClientProvider>,
  );
  return onChange;
};

describe("NetworkFilters", () => {
  it("searches all the objects", () => {
    const onChange = renderFilters({ world: "organizer" });
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "milk" },
    });
    fireEvent.submit(screen.getByRole("search"));
    expect(onChange).toHaveBeenCalledWith({
      world: "organizer",
      search: "milk",
    });
  });

  it("hides an object", () => {
    const onChange = renderFilters({ world: "organizer" });
    const chip = screen.getByRole("button", { pressed: true });
    fireEvent.click(chip);
    expect(onChange).toHaveBeenCalledWith({ world: "organizer", hide: "todo" });
  });

  it("shows the filters of the objects, and removes them", () => {
    const onChange = renderFilters({
      world: "organizer",
      "todo.title": "ct.milk",
    });
    expect(screen.getByText(/Title/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Remove filter on/));
    expect(onChange).toHaveBeenCalledWith({ world: "organizer" });
  });

  it("clears all", () => {
    const onChange = renderFilters({ world: "organizer", search: "x" });
    fireEvent.click(screen.getByText("Clear all"));
    expect(onChange).toHaveBeenCalledWith({ world: "organizer" });
  });
});
