import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SideBar from "./SideBar";
import { resetSession, setSession } from "utils/session";

afterEach(resetSession);

const renderAt = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <SideBar />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("SideBar by role", () => {
  it("shows add and Designer links to admins (no edit model icon)", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "admin" },
      role: "admin",
    });
    renderAt("/demos/todo/list");
    expect(screen.getAllByLabelText("Add").length).toBeGreaterThan(0);
    // - the model editor is reached from the Designer, not from each model
    expect(screen.queryAllByLabelText("Edit model")).toHaveLength(0);
    expect(screen.getByTestId("sidebar")).toHaveTextContent("Designer");
    expect(screen.getByTestId("sidebar")).toHaveTextContent("Admin");
  });

  it("hides them from viewers", () => {
    setSession({
      authEnabled: true,
      user: { id: 2, email: "v@b.c", role: "viewer" },
      role: "viewer",
    });
    renderAt("/demos/todo/list");
    expect(screen.queryAllByLabelText("Add")).toHaveLength(0);
    expect(screen.queryAllByLabelText("Edit model")).toHaveLength(0);
    expect(screen.getByTestId("sidebar")).not.toHaveTextContent("Designer");
    expect(screen.getByTestId("sidebar")).not.toHaveTextContent("Admin");
  });

  it("Admin section: Users below the main links", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "admin" },
      role: "admin",
    });
    renderAt("/users");
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar.querySelector("ul a[href='/users']")).toBeTruthy();
    expect(
      sidebar.querySelector(".sections-links a[href='/admin']"),
    ).toBeTruthy();
  });
});
