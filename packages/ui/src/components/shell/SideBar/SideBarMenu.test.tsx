import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SideBar from "./SideBar";

// - 10 apps (enough for the filter) in 2 sections
// - the rest of the module is the real one (ex: designerWorld)
vi.mock("./appMenus", async (importOriginal) => {
  const item = (i: number) => ({
    id: "app" + i,
    text: (i % 2 ? "Wine " : "Music ") + i,
    icon: "todo.svg",
    defaultViewMany: "list",
    world: i < 5 ? "drinks" : "fun",
  });
  const items = Array.from({ length: 10 }, (_, i) => item(i));
  return {
    ...(await importOriginal<typeof import("./appMenus")>()),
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
  it("are not shown (in the sitemap menu of the top bar)", () => {
    renderAt("/apps/app1/browse/5");
    expect(screen.queryByText("Château Margaux")).toBeNull();
    expect(screen.queryByText("All favorites")).toBeNull();
  });
});

describe("SideBar filter", () => {
  it("filters the apps", () => {
    renderAt("/apps");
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
    renderAt("/apps");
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
