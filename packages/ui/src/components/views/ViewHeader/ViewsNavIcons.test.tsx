import { render as rtlRender, screen, fireEvent } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { resetSession, setSession } from "utils/session";
import ViewsNavIcons from "./ViewsNavIcons";

// - the component uses react-query (useQueryClient): render it in a provider
const render = (ui: ReactElement) => {
  const client = new QueryClient();
  return rtlRender(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

describe("ViewsNavIcons (List and Cards)", () => {
  it("has the views of many records in the split button", () => {
    render(
      <MemoryRouter>
        <ViewsNavIcons entity="todo" view="list" />
      </MemoryRouter>,
    );
    // - split button: the current view (List), the menu of the views
    expect(screen.getByRole("button", { name: "List" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Views" }));
    // - the todo fixture has noStats: no Stats
    const names = screen
      .getAllByRole("menuitemradio")
      .map((b) => b.textContent);
    expect(names.slice(0, 2)).toEqual(["List", "Cards"]);
    expect(names).not.toContain("Stats");
    expect(names).toContain("Mass update");

    fireEvent.click(screen.getByLabelText("More actions"));
    expect(screen.queryByRole("menuitem", { name: "Mass update" })).toBeNull();
  });

  it("has Export > CSV data in the menu of List and Cards (w/ the filters)", async () => {
    const fetchMock = vi.fn(async () => new Response("a,b\n1,2"));
    vi.stubGlobal("fetch", fetchMock);
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    render(
      <MemoryRouter initialEntries={["/todo/cards?title=ct.milk&page=2"]}>
        <ViewsNavIcons entity="todo" view="cards" />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Export/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "CSV data" }));
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const calledUrl = String(
      (fetchMock.mock.calls[0] as unknown as [string])[0],
    );
    expect(calledUrl).toMatch(/todo\?/);
    expect(calledUrl).toContain("format=csv");
    expect(calledUrl).toContain("title=ct.milk");
    expect(calledUrl).not.toContain("page=");
    vi.unstubAllGlobals();
  });

  it("has Export > JSON data in the menu of List and Cards", async () => {
    const fetchMock = vi.fn(async () => new Response("[]"));
    vi.stubGlobal("fetch", fetchMock);
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    render(
      <MemoryRouter initialEntries={["/todo/list?order=title.desc"]}>
        <ViewsNavIcons entity="todo" view="list" />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Export/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "JSON data" }));
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const calledUrl = String(
      (fetchMock.mock.calls[0] as unknown as [string])[0],
    );
    expect(calledUrl).toContain("format=json");
    expect(calledUrl).toContain("order=title.desc");
    vi.unstubAllGlobals();
  });

  it("has Designer > Edit layout in the menu of Browse and Edit", () => {
    render(
      <MemoryRouter>
        <ViewsNavIcons entity="todo" view="browse" id="1" />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText("More actions"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Designer/ }));
    expect(
      screen.getByRole("menuitem", { name: "Edit layout" }),
    ).toBeInTheDocument();
  });
});

describe("ViewsNavIcons: new record (+)", () => {
  afterEach(resetSession);
  const renderList = () =>
    render(
      <MemoryRouter>
        <ViewsNavIcons entity="todo" view="list" />
      </MemoryRouter>,
    );
  it("is left of the views toggle, for editors", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "u@t.io", role: "editor" },
      role: "editor",
    });
    renderList();
    const plus = screen.getByRole("link", { name: "New task" });
    const toggle = screen.getByRole("button", { name: "Views" });
    expect(
      plus.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
  it.each([
    ["browse", "Edit"],
    ["edit", "Browse"],
  ])("is left of the other view icon in %s", (view, other) => {
    render(
      <MemoryRouter>
        <ViewsNavIcons entity="todo" view={view} id="1" />
      </MemoryRouter>,
    );
    const plus = screen.getByRole("link", { name: "New task" });
    const link = screen.getByRole("link", { name: other });
    expect(
      plus.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
  it("is not there for viewers", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "u@t.io", role: "viewer" },
      role: "viewer",
    });
    renderList();
    expect(screen.queryByRole("link", { name: "New task" })).toBeNull();
  });
});
