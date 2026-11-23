import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ViewsNavIcons from "./ViewsNavIcons";

describe("ViewsNavIcons (List and Cards)", () => {
  it("has only List and Cards in the toggle, other views in the menu", () => {
    render(
      <MemoryRouter>
        <ViewsNavIcons entity="todo" view="list" />
      </MemoryRouter>,
    );
    const toggle = screen.getByRole("group");
    expect(toggle.querySelectorAll("a")).toHaveLength(2);
    expect(toggle.querySelector("a.cards")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("More actions"));
    // - the todo fixture has noStats: no Stats in the menu
    expect(
      screen.getByRole("menuitem", { name: "Mass update" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Stats" })).toBeNull();
  });

  it("has Edit layout in the menu of Browse and Edit", () => {
    render(
      <MemoryRouter>
        <ViewsNavIcons entity="todo" view="browse" id="1" />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    expect(
      screen.getByRole("menuitem", { name: "Edit layout" }),
    ).toBeInTheDocument();
  });
});
