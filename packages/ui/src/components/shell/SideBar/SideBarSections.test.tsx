import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SideBar from "./SideBar";
import {
  addEmptySection,
  removeEmptySection,
  renameEmptySection,
} from "./navSections";
import { resetSession, setSession } from "utils/session";

afterEach(() => {
  resetSession();
  localStorage.clear();
});

const renderAs = (role: "admin" | "viewer") => {
  setSession({
    authEnabled: true,
    user: { id: 1, email: "a@b.c", role },
    role,
  });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/demos/todo/list"]}>
        <SideBar />
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

const openMenu = (idx = 0) =>
  fireEvent.click(screen.getAllByLabelText("Section menu")[idx]);

describe("SideBar sections menu (⋮)", () => {
  it("is there for admins only", () => {
    renderAs("viewer");
    expect(screen.queryAllByLabelText("Section menu")).toHaveLength(0);
  });

  it("has Add Section, Rename, Delete", () => {
    renderAs("admin");
    openMenu();
    expect(screen.getByRole("menuitem", { name: "Add Section" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Rename" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Delete" })).toBeTruthy();
  });

  it("adds an empty section, renames and deletes it", () => {
    renderAs("admin");
    const sidebar = screen.getByTestId("sidebar");
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Add Section" }));
    fireEvent.change(screen.getByLabelText("Section name"), {
      target: { value: "travel" },
    });
    fireEvent.click(screen.getByText("OK"));
    expect(sidebar).toHaveTextContent("Travel");
    expect(localStorage.getItem("evol-nav-sections")).toBe('["travel"]');

    // - the new section is the 2nd one
    openMenu(1);
    fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
    fireEvent.change(screen.getByLabelText("Section name"), {
      target: { value: "trips" },
    });
    fireEvent.click(screen.getByText("OK"));
    expect(sidebar).toHaveTextContent("Trips");
    expect(sidebar).not.toHaveTextContent("Travel");

    openMenu(1);
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    const dialog = screen.getByTestId("modal");
    expect(within(dialog).getByText(/Delete the section "trips"/)).toBeTruthy();
    fireEvent.click(within(dialog).getByText("OK"));
    expect(sidebar).not.toHaveTextContent("Trips");
  });

  it("refuses a section that exists", () => {
    renderAs("admin");
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Add Section" }));
    fireEvent.change(screen.getByLabelText("Section name"), {
      target: { value: "demos" },
    });
    fireEvent.click(screen.getByText("OK"));
    expect(localStorage.getItem("evol-nav-sections")).toBeNull();
  });
});

describe("navSections", () => {
  it("adds, renames and removes empty sections", () => {
    expect(addEmptySection(["a"], "b")).toEqual(["a", "b"]);
    expect(addEmptySection(["a"], "a")).toEqual(["a"]);
    expect(renameEmptySection(["a", "b"], "a", "c")).toEqual(["c", "b"]);
    expect(renameEmptySection(["a", "b"], "a", "b")).toEqual(["b"]);
    expect(removeEmptySection(["a", "b"], "a")).toEqual(["b"]);
  });
});
