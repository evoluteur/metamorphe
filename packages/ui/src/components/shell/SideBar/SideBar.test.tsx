import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter as Router } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SideBar from "./SideBar";
import { resetSession, setSession } from "utils/session";

afterEach(() => {
  resetSession();
  localStorage.clear();
});

const renderAt = (path: string, collapsed = false, onClickToggle = vi.fn()) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Router initialEntries={[path]}>
        <SideBar collapsed={collapsed} onClickToggle={onClickToggle} />
      </Router>
    </QueryClientProvider>,
  );

describe("SideBar widget tests", () => {
  it("SideBar shows My Apps", async () => {
    renderAt("/");
    const sidebar = screen.getByTestId("sidebar");
    // - documentation is hidden for now
    expect(sidebar).not.toHaveTextContent("Documentation");
    expect(sidebar).toHaveTextContent("My Apps");
  });

  it("shows the apps on the home page too", () => {
    renderAt("/");
    expect(
      screen.getByTestId("sidebar").querySelectorAll("ul > li a").length,
    ).toBeGreaterThan(0);
  });

  it("shows the Admin pages, no apps, on the Users page", () => {
    renderAt("/users");
    const links = [
      ...screen.getByTestId("sidebar").querySelectorAll("ul a"),
    ].map((a) => a.getAttribute("href"));
    // - Users, then the Admin pages moved from the Designer
    expect(links).toEqual([
      "/users",
      "/admin/network",
      "/admin/specs",
      "/admin/openapi",
    ]);
  });

  it("has a Dashboards link for everyone (viewers too)", () => {
    setSession({
      authEnabled: true,
      user: { id: 2, email: "v@b.c", role: "viewer" },
      role: "viewer",
    });
    renderAt("/dashboards");
    const link = screen.getByRole("link", { name: "Dashboards" });
    expect(link.getAttribute("href")).toBe("/dashboards");
    expect(link.getAttribute("aria-current")).toBe("page");
    // - not in My Apps
    expect(
      screen
        .getByRole("link", { name: "My Apps" })
        .getAttribute("aria-current"),
    ).toBeNull();
  });

  it("highlights the current app and My Apps", () => {
    renderAt("/apps/todo/list");
    const current = screen
      .getByTestId("sidebar")
      .querySelectorAll('[aria-current="page"]');
    const hrefs = [...current].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/apps");
    expect(hrefs).toContain("/apps/todo/list");
  });

  it("has a toggle button w/ a label", () => {
    const onClickToggle = vi.fn();
    renderAt("/", false, onClickToggle);
    fireEvent.click(screen.getByRole("button", { name: "Collapse menu" }));
    expect(onClickToggle).toHaveBeenCalled();
  });

  it("gives the links a tooltip when collapsed", () => {
    renderAt("/apps/todo/list", true);
    expect(screen.getByRole("button", { name: "Expand menu" })).toBeTruthy();
    expect(screen.getByTitle("My Apps")).toBeTruthy();
  });

  it("keeps the collapsed sections", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "admin" },
      role: "admin",
    });
    renderAt("/apps/todo/list");
    const header = screen
      .getByTestId("sidebar")
      .querySelector("li.menu-world > button") as HTMLButtonElement;
    fireEvent.click(header);
    expect(header.getAttribute("aria-expanded")).toBe("false");
    expect(localStorage.getItem("evol-nav-closed")).not.toBe("[]");
  });
});
