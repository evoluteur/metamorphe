import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { resetSession, setSession } from "utils/session";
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

  it("has Export > CSV in the menu of List and Cards (w/ the filters)", async () => {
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
    fireEvent.click(screen.getByRole("menuitem", { name: "CSV" }));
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

  it("has Export > JSON in the menu of List and Cards", async () => {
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
    fireEvent.click(screen.getByRole("menuitem", { name: "JSON" }));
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
    const toggle = screen.getByRole("group");
    expect(
      plus.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING,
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
