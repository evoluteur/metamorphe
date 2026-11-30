import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setModels } from "utils/moMa";
import { resetSession, setSession } from "utils/session";
import todo from "../../fixtures/todo";
import Dashboard from "./Dashboard";
import { dashboard, dashboardGraph } from "./testModels";

let urls: string[] = [];
let patches: { path: string; body: Record<string, unknown> }[] = [];

const renderAt = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/dashboards/:id" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Dashboard", () => {
  beforeEach(() => {
    urls = [];
    patches = [];
    setModels([todo, dashboard, dashboardGraph] as never[]);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (u: string, opts: RequestInit = {}) => {
        const path = String(u);
        urls.push((opts.method || "GET") + " " + path);
        if (opts.method === "DELETE") {
          return new Response(JSON.stringify({ id: 1 }));
        }
        if (opts.method === "PATCH") {
          patches.push({ path, body: JSON.parse(String(opts.body)) });
          return new Response(String(opts.body));
        }
        if (path.includes("dashboard_graph")) {
          return new Response(
            JSON.stringify({
              rows: [
                {
                  id: 1,
                  title: "Tasks by Priority",
                  entity: "todo",
                  field: "priority",
                  chartType: 2,
                  width: 2,
                  filters: "complete=0",
                  position: 1,
                },
                {
                  id: 2,
                  title: "Gone",
                  entity: "nope",
                  field: "x",
                  position: 2,
                  width: 1,
                },
              ],
              total: 2,
            }),
          );
        }
        if (path.match(/dashboard\/4/)) {
          return new Response(
            JSON.stringify({ id: 4, name: "Main", columns: 2 }),
          );
        }
        // - data of the charts
        return new Response("[]");
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetSession();
    setModels([todo] as never[]);
  });

  it("shows the graphs of the dashboard (w/ their filters)", async () => {
    renderAt("/dashboards/4");
    expect(await screen.findByText("Main")).toBeInTheDocument();
    expect(await screen.findByText("Tasks by Priority")).toBeInTheDocument();
    // - its type (Pie) is shown in its split button
    expect(screen.getByRole("button", { name: "Pie" })).toBeInTheDocument();
    // - the graphs of the dashboard, in order
    expect(
      urls.some(
        (u) => u.includes("dashboard_graph") && u.includes("dashboard=in.4"),
      ),
    ).toBe(true);
    // - a graph of an unknown object: a warning
    expect(screen.getByText(/Unknown object or field/)).toBeInTheDocument();
  });

  it("removes a graph in setup mode (editors), on Save", async () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "editor" },
      role: "editor",
    });
    renderAt("/dashboards/4");
    await screen.findByText("Tasks by Priority");
    // - no "x" until the setup icon is clicked
    expect(
      screen.queryByRole("button", { name: 'Remove "Tasks by Priority"' }),
    ).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: "Set up the dashboard" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: 'Remove "Tasks by Priority"' }),
    );
    // - gone from the draft, not deleted yet
    expect(screen.queryByTestId("graph-1")).toBeNull();
    expect(urls.some((u) => u.startsWith("DELETE"))).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(
        urls.some(
          (u) => u.startsWith("DELETE") && u.includes("dashboard_graph/1"),
        ),
      ).toBe(true),
    );
  });

  it("drops the changes on Cancel", async () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "editor" },
      role: "editor",
    });
    renderAt("/dashboards/4");
    await screen.findByText("Tasks by Priority");
    fireEvent.click(
      screen.getByRole("button", { name: "Set up the dashboard" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: 'Remove "Tasks by Priority"' }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByTestId("graph-1")).toBeInTheDocument();
    expect(urls.some((u) => u.startsWith("DELETE"))).toBe(false);
  });

  it("renames a graph inline in setup mode (editors)", async () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "editor" },
      role: "editor",
    });
    renderAt("/dashboards/4");
    await screen.findByText("Tasks by Priority");
    fireEvent.click(
      screen.getByRole("button", { name: "Set up the dashboard" }),
    );
    const input = screen.getByRole("textbox", { name: "Title of the graph" });
    expect(input).toHaveValue("Tasks by Priority");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Open tasks" } });
    fireEvent.blur(input);
    // - saved on Save (not before)
    expect(patches).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(
        patches.some(
          (p) =>
            p.path.includes("dashboard_graph/1") &&
            p.body.title === "Open tasks",
        ),
      ).toBe(true),
    );
  });

  it("has no setup icon for viewers", async () => {
    setSession({
      authEnabled: true,
      user: { id: 2, email: "v@b.c", role: "viewer" },
      role: "viewer",
    });
    renderAt("/dashboards/4");
    await screen.findByText("Tasks by Priority");
    expect(
      screen.queryByRole("button", { name: "Set up the dashboard" }),
    ).toBeNull();
  });

  it("moves (drag and drop) and resizes the graphs in setup mode, on Save", async () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "a@b.c", role: "editor" },
      role: "editor",
    });
    renderAt("/dashboards/4");
    await screen.findByText("Tasks by Priority");
    fireEvent.click(
      screen.getByRole("button", { name: "Set up the dashboard" }),
    );
    // - resize: arrows on the right edge (the dashboard has 2 columns)
    const edge = screen.getByRole("slider", { name: "Width of Gone" });
    expect(edge).toHaveAttribute("aria-valuenow", "1");
    fireEvent.keyDown(edge, { key: "ArrowRight" });
    expect(
      screen.getByRole("slider", { name: "Width of Gone" }),
    ).toHaveAttribute("aria-valuenow", "2");
    // - move: "Gone" dropped before "Tasks by Priority"
    fireEvent.dragStart(screen.getByTestId("graph-2"));
    fireEvent.dragOver(screen.getByTestId("graph-1"));
    fireEvent.drop(screen.getByTestId("graph-1"));
    // - saved on Save (not before)
    expect(patches).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(patches.length).toBe(2));
    expect(patches).toContainEqual({
      path: expect.stringContaining("dashboard_graph/2"),
      body: { position: 1, width: 2 },
    });
    expect(patches).toContainEqual({
      path: expect.stringContaining("dashboard_graph/1"),
      body: { position: 2 },
    });
  });
});
