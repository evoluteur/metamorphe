import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FilterPopup from "./FilterPopup";
import type { Field, LovListItem } from "types/model";

const field = { id: "actors", type: "lov", label: "Actors" } as Field;

const renderPopup = (list: LovListItem[]) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FilterPopup
        fields={[field]}
        query={{}}
        getList={() => list}
        onChange={() => {}}
        onClose={() => {}}
      />
    </QueryClientProvider>,
  );

const names = (n: number): LovListItem[] =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, text: "Actor " + i }));

describe("FilterPopup", () => {
  it("has no search w/ 20 values or less", () => {
    renderPopup(names(20));
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("searches the values (w/o case nor accents) when more than 20", () => {
    renderPopup([...names(20), { id: 99, text: "Akio Ōtsuka" }]);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "otsu" },
    });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getByLabelText("Akio Ōtsuka")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzz" },
    });
    expect(screen.getByText("No match.")).toBeInTheDocument();
  });
});
