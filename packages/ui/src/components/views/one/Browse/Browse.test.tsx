import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel } from "utils/moMa";
import Browse from "./Browse";
import type { Model } from "types/model";

const renderBrowse = (data: Record<string, unknown>, onClose?: () => void) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Browse
          entity="todo"
          model={getModel("todo") as Model}
          data={{ id: 0, ...data }}
          onClose={onClose}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Browse", () => {
  it("shows all the fields in their panels, even the empty ones", () => {
    renderBrowse({ title: "Buy milk", duedate: "2026-01-01" });
    expect(screen.getByText("Due Date")).toBeInTheDocument();
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getAllByTestId("panel").length).toBeGreaterThan(0);
    expect(screen.getByText("Category")).toBeInTheDocument();
    expect(screen.queryByText(/empty fields/)).toBeNull();
  });

  it("has a Close button in a side panel", () => {
    const onClose = vi.fn();
    renderBrowse({ title: "x" }, onClose);
    fireEvent.click(screen.getByText("Close"));
    expect(onClose).toHaveBeenCalled();
  });
});
