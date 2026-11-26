import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SideBar from "./SideBar";

// - 10 apps (enough for the filter) in 2 sections
vi.mock("./appMenus", () => {
  const item = (i: number) => ({
    id: "app" + i,
    text: (i % 2 ? "Wine " : "Music ") + i,
    icon: "todo.svg",
    defaultViewMany: "list",
    world: i < 5 ? "drinks" : "fun",
  });
  const items = Array.from({ length: 10 }, (_, i) => item(i));
  return {
    getDemosMenuByWorld: () => [
      { world: "drinks", items: items.slice(0, 5) },
      { world: "fun", items: items.slice(5) },
    ],
    getDesignerMenu: () => [],
    getAdminMenu: () => [],
    adminWorld: "admin",
  };
});

// - 7 favorites (1 more than shown)
vi.mock("./navFavorites", () => ({
  maxFavorites: 6,
  useNavFavorites: (enabled: boolean) => ({
    favorites: enabled
      ? [
          {
            id: "1",
            entity: "app1",
            recordId: "5",
            title: "Château Margaux",
            icon: "todo.svg",
          },
        ]
      : [],
    total: enabled ? 7 : 0,
  }),
}));

const renderAt = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <SideBar />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("SideBar favorites", () => {
  it("shows the favorites first, w/ a link to all", () => {
    renderAt("/demos/app1/browse/5");
    const sidebar = screen.getByTestId("sidebar");
    const fav = screen.getByText("Château Margaux").closest("a");
    expect(fav?.getAttribute("href")).toBe("/demos/app1/browse/5");
    expect(fav?.getAttribute("aria-current")).toBe("page");
    expect(sidebar.querySelector("ul > li")).toHaveTextContent("Favorites");
    expect(screen.getByText("All favorites")).toBeTruthy();
  });

  it("are not in the Users page", () => {
    renderAt("/users");
    expect(screen.queryByText("Château Margaux")).toBeNull();
  });
});

describe("SideBar filter", () => {
  it("filters the apps and the favorites", () => {
    renderAt("/demos");
    const input = screen.getByLabelText("Filter apps");
    fireEvent.change(input, { target: { value: "wine" } });
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toHaveTextContent("Wine 1");
    expect(sidebar).not.toHaveTextContent("Music 0");
    expect(sidebar).not.toHaveTextContent("Château Margaux");

    fireEvent.change(input, { target: { value: "zzz" } });
    expect(sidebar).toHaveTextContent("No match");

    fireEvent.keyDown(input, { key: "Escape" });
    expect(sidebar).toHaveTextContent("Music 0");
  });

  it("opens the closed sections while filtering", () => {
    renderAt("/demos");
    const header = screen.getByText("Drinks").closest("button")!;
    fireEvent.click(header);
    expect(header.getAttribute("aria-expanded")).toBe("false");
    fireEvent.change(screen.getByLabelText("Filter apps"), {
      target: { value: "wine 1" },
    });
    const app = screen.getByText("Wine 1").closest("li");
    expect(app?.className).not.toContain("world-closed");
  });
});
