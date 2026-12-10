// - links and pages hidden by role (the server refuses these actions anyway)
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { resetSession, setSession } from "utils/session";
import { getModel } from "utils/moMa";
import ViewsNavIcons from "components/views/ViewHeader/ViewsNavIcons";
import Cards from "components/views/many/Cards/Cards";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { i18n_actions } from "i18n/i18n";
import Browse from "components/views/one/Browse/Browse";
import EvolRoutes from "routes/EvolRoutes";
import RequireRole from "./RequireRole";
import type { Role } from "types/api";

vi.mock("components/views/one/One", () => ({
  default: () => <div>ONE VIEW</div>,
}));
vi.mock("components/views/many/Many", () => ({
  default: () => <div>MANY VIEW</div>,
}));

const as = (role: Role) =>
  setSession({
    authEnabled: true,
    user: { id: 1, email: "u@t.io", role },
    role,
  });

afterEach(resetSession);

const todo = getModel("todo")!;
const record = { id: 5, title: "Buy milk" };

describe("hidden for viewers, shown to editors", () => {
  it("Browse/Edit toggle", () => {
    as("viewer");
    const { unmount } = render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <ViewsNavIcons entity="todo" view="browse" id="5" />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.queryByLabelText("Edit")).toBeNull();
    unmount();
    as("editor");
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <ViewsNavIcons entity="todo" view="browse" id="5" />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByLabelText("Edit")).toBeTruthy();
  });

  it("menu (⋮) on cards: edit, delete (no duplicate)", () => {
    const renderCards = () =>
      render(
        <QueryClientProvider client={new QueryClient()}>
          <MemoryRouter>
            <Cards entity="todo" model={todo} data={[record]} />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    as("viewer");
    const { unmount } = renderCards();
    expect(screen.queryByLabelText(i18n_actions.moreActions)).toBeNull();
    unmount();
    as("editor");
    renderCards();
    fireEvent.click(screen.getByLabelText(i18n_actions.moreActions));
    expect(screen.getAllByRole("menuitem").map((b) => b.textContent)).toEqual([
      i18n_actions.edit,
      i18n_actions.delete1,
    ]);
  });

  it("Edit button in Browse", () => {
    as("viewer");
    const { unmount } = render(
      <MemoryRouter>
        <Browse entity="todo" model={todo} data={record} />
      </MemoryRouter>,
    );
    expect(screen.queryByText("Edit")).toBeNull();
    unmount();
    as("editor");
    render(
      <MemoryRouter>
        <Browse entity="todo" model={todo} data={record} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Edit")).toBeTruthy();
  });
});

const Where = () => <div data-testid="where">{useLocation().pathname}</div>;
const openAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/apps/*"
          element={
            <>
              <EvolRoutes />
              <Where />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

describe("Edit url", () => {
  it("sends viewers to Browse (or the list for a new record)", async () => {
    as("viewer");
    const { unmount } = openAt("/apps/todo/edit/5");
    expect(await screen.findByText("ONE VIEW")).toBeTruthy();
    expect(screen.getByTestId("where")).toHaveTextContent(
      "/apps/todo/browse/5",
    );
    unmount();
    openAt("/apps/todo/edit/0");
    expect(screen.getByTestId("where")).toHaveTextContent("/apps/todo/list");
  });

  it("opens Edit for editors", () => {
    as("editor");
    openAt("/apps/todo/edit/5");
    expect(screen.getByTestId("where")).toHaveTextContent("/apps/todo/edit/5");
  });
});

describe("RequireRole", () => {
  it("shows the page to admins only", () => {
    as("editor");
    const { unmount } = render(
      <RequireRole role="admin">ADMIN PAGE</RequireRole>,
    );
    expect(screen.queryByText("ADMIN PAGE")).toBeNull();
    expect(screen.getByText("This page needs the admin role.")).toBeTruthy();
    unmount();
    as("admin");
    render(<RequireRole role="admin">ADMIN PAGE</RequireRole>);
    expect(screen.getByText("ADMIN PAGE")).toBeTruthy();
  });
});
