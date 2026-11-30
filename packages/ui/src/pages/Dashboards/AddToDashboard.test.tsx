import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel, setModels } from "utils/moMa";
import { resetSession, setSession } from "utils/session";
import todo from "../../fixtures/todo";
import AddToDashboard from "./AddToDashboard";
import type { Field, Model } from "types/model";

import { dashboard, dashboardGraph } from "./testModels";

let posted: Record<string, unknown> | null = null;
// - urls and bodies of all the POSTs
let posts: { url: string; body: Record<string, unknown> }[] = [];

const renderButton = () => {
  const m = getModel("todo") as Model;
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <AddToDashboard
          model={m}
          field={m.fields.find((f) => f.id === "priority") as Field}
          title="Tasks by Priority"
          query={{ complete: "0" }}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe("AddToDashboard", () => {
  beforeEach(() => {
    posted = null;
    posts = [];
    localStorage.clear();
    setModels([todo, dashboard, dashboardGraph] as never[]);
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "editor" },
      role: "editor",
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (u: string, opts: RequestInit = {}) => {
        const path = String(u);
        if (opts.method === "POST") {
          posted = JSON.parse(String(opts.body));
          posts.push({ url: path, body: posted as Record<string, unknown> });
          return new Response(JSON.stringify({ id: 9, ...posted }));
        }
        if (path.includes("dashboard_graph")) {
          return new Response(JSON.stringify({ rows: [], total: 2 }));
        }
        return new Response(
          JSON.stringify({ rows: [{ id: 4, name: "Main" }], total: 1 }),
        );
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetSession();
    setModels([todo] as never[]);
  });

  it("adds the graph to a dashboard of its menu", async () => {
    localStorage.setItem("evol-todo-charts-priority", "pie");
    renderButton();
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Add to Dashboard/ }));
    const main = await screen.findByRole("menuitem", { name: "Main" });
    expect(
      screen.getByRole("menuitem", { name: "New dashboard..." }),
    ).toBeInTheDocument();
    fireEvent.click(main);
    await waitFor(() => expect(posted).not.toBeNull());
    expect(posted).toMatchObject({
      title: "Tasks by Priority",
      dashboard: 4,
      entity: "todo",
      field: "priority",
      chartType: 2,
      width: 1,
      position: 3,
      filters: "complete=0",
    });
  });

  it("creates a new dashboard w/ the graph", async () => {
    renderButton();
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Add to Dashboard/ }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "New dashboard..." }),
    );
    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Tasks" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(posts).toHaveLength(2));
    expect(posts[0].url).toMatch(/\/dashboard\b(?!_)/);
    expect(posts[0].body).toMatchObject({ name: "Tasks" });
    expect(posts[1].url).toContain("dashboard_graph");
    expect(posts[1].body).toMatchObject({
      title: "Tasks by Priority",
      dashboard: 9,
      entity: "todo",
      field: "priority",
    });
  });

  it("adds the network of an app (w/o filters)", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <AddToDashboard network="music" title="Music Network" />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Add to Dashboard/ }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Main" }));
    await waitFor(() => expect(posted).not.toBeNull());
    expect(posted).toMatchObject({
      title: "Music Network",
      dashboard: 4,
      entity: "_network",
      field: "music",
      filters: null,
    });
  });

  it("is not shown to viewers", () => {
    setSession({
      authEnabled: true,
      user: { id: 2, email: "v@b.c", role: "viewer" },
      role: "viewer",
    });
    renderButton();
    expect(screen.queryByRole("button", { name: "More actions" })).toBeNull();
  });
});
