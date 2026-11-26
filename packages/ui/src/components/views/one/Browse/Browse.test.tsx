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
  it("shows the fields w/ values in their panels, hides the empty ones", () => {
    renderBrowse({ title: "Buy milk", duedate: "2026-01-01" });
    expect(screen.getByText("Due Date")).toBeInTheDocument();
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getAllByTestId("panel").length).toBeGreaterThan(0);
    expect(screen.queryByText("Category")).toBeNull();
    fireEvent.click(screen.getByText(/Show empty fields/));
    expect(screen.getByText("Category")).toBeInTheDocument();
    expect(screen.getByText("Hide empty fields")).toBeInTheDocument();
  });

  it("has a Close button in a side panel", () => {
    const onClose = vi.fn();
    renderBrowse({ title: "x" }, onClose);
    fireEvent.click(screen.getByText("Close"));
    expect(onClose).toHaveBeenCalled();
  });

  it('remembers "Show empty fields" (localStorage)', () => {
    localStorage.clear();
    const { unmount } = renderBrowse({ title: "x" });
    fireEvent.click(screen.getByText(/Show empty fields/));
    unmount();
    renderBrowse({ title: "y" });
    expect(screen.getByText("Hide empty fields")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Hide empty fields"));
    expect(localStorage.getItem("evol-browse-show-empty")).toBeNull();
  });
});
