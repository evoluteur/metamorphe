import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NavMenu from "./NavMenu";

describe("NavMenu (sitemap of the top bar)", () => {
  it("lists the apps, their objects, then their views", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <NavMenu withPicks={false} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go to" }));
    // - the fixture "todo" is in the app "demos"
    fireEvent.click(screen.getByRole("menuitem", { name: "Demos" }));
    // - an object: a row of its views
    fireEvent.click(screen.getByRole("menuitem", { name: "To-Do List" }));
    expect(screen.getByRole("menuitem", { name: "List" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Cards" })).toBeInTheDocument();
    // - "+" (new record) on the right of the views (logins off: admin)
    expect(
      screen.getByRole("menuitem", { name: "New task" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Graph" })).toBeInTheDocument();
    // - no favorites... w/o picks
    expect(screen.queryByRole("menuitem", { name: "Favorites" })).toBeNull();
  });
});
