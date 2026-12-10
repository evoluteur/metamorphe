import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Graph, { graphWorlds } from "./Graph";

let fetchMock: ReturnType<typeof vi.fn>;
const fetchedUrls = () =>
  fetchMock.mock.calls.map((c) => String((c as unknown as [string])[0]));

const renderAt = (path = "/dashboards/graph") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="/dashboards/graph/:world?/:object?/:field?"
            element={<Graph />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Graph (Dashboards)", () => {
  beforeEach(() => {
    // - the chart asks the API for its data
    fetchMock = vi.fn(async () => new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lists the worlds w/ objects to chart", () => {
    expect(graphWorlds()).toEqual([
      { world: "demos", models: [expect.objectContaining({ id: "todo" })] },
    ]);
  });

  it("has dropdowns for the world, object and field (no graph type)", () => {
    renderAt();
    expect(screen.getByLabelText("App")).toHaveValue("demos");
    expect(screen.getByLabelText("Object")).toHaveValue("todo");
    // - the fields to chart: on the Graph page, all the text fields (Title)
    // - and the dates too
    const fields = [
      ...(screen.getByLabelText("Group by") as HTMLSelectElement).options,
    ].map((o) => o.value);
    expect(fields).toEqual([
      "title",
      "duedate",
      "category",
      "priority",
      "complete",
    ]);
    // - the objects, then (after a separator) the network of the app
    const objects = [
      ...(screen.getByLabelText("Object") as HTMLSelectElement).options,
    ].map((o) => o.value);
    expect(objects).toEqual(["todo", "_network"]);
    // - the graph type is the toggle of the graph
    expect(screen.queryByLabelText("Graph type")).toBeNull();
  });

  it("takes the choices from the url, and changes them", () => {
    renderAt("/dashboards/graph/demos/todo/priority");
    expect(screen.getByLabelText("Group by")).toHaveValue("priority");
    expect(screen.getByText("Tasks by Priority")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Group by"), {
      target: { value: "category" },
    });
    expect(screen.getByLabelText("Group by")).toHaveValue("category");
    expect(screen.getByText("Tasks by Category")).toBeInTheDocument();
  });

  it("has no + for a second field (hidden for now)", () => {
    renderAt("/dashboards/graph/demos/todo/priority");
    expect(screen.queryByLabelText("Split by")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Split by another field" }),
    ).toBeNull();
  });

  it("shows Split by when it is in the url", () => {
    renderAt("/dashboards/graph/demos/todo/priority?_by=category");
    expect(screen.getByLabelText("Split by")).toHaveValue("category");
  });

  it("takes the type of graph from the url (chat), as a click on its toggle", async () => {
    localStorage.clear();
    renderAt("/dashboards/graph/demos/todo/priority?complete=0&_type=table");
    // - kept as the choice of the toggle
    await waitFor(() =>
      expect(localStorage.getItem("evol-todo-charts-priority")).toBe("table"),
    );
    expect(screen.getByRole("button", { name: "Table" })).toBeInTheDocument();
    // - not a filter: the graph gets the filters only
    expect(fetchedUrls().some((u) => u.includes("_type"))).toBe(false);
  });

  it("shows the network of the app (w/o the filters bar)", () => {
    renderAt("/dashboards/graph/demos/todo/category?complete=0");
    expect(screen.getByTestId("filtersbar")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Object"), {
      target: { value: "_network" },
    });
    expect(screen.getByLabelText("Object")).toHaveValue("_network");
    // - no field dropdown, no filters
    expect(screen.queryByLabelText("Group by")).toBeNull();
    expect(screen.queryByTestId("filtersbar")).toBeNull();
    // - no chart, and no title nor world dropdown of the Network page
    expect(screen.queryByText("Tasks by Category")).toBeNull();
    expect(screen.queryByText("Relationships")).toBeNull();
  });

  it("has filters and search, used by the graph (and kept w/ the field)", async () => {
    renderAt("/dashboards/graph/demos/todo/priority?complete=0");
    expect(screen.getByTestId("filtersbar")).toBeInTheDocument();
    await waitFor(() =>
      expect(fetchedUrls().some((u) => u.includes("complete=0"))).toBe(true),
    );
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "milk" },
    });
    fireEvent.submit(screen.getByRole("search"));
    await waitFor(() =>
      expect(
        fetchedUrls().some(
          (u) => u.includes("search=milk") && u.includes("complete=0"),
        ),
      ).toBe(true),
    );
    // - another field: same filters
    fetchMock.mockClear();
    fireEvent.change(screen.getByLabelText("Group by"), {
      target: { value: "category" },
    });
    await waitFor(() =>
      expect(
        fetchedUrls().some(
          (u) => u.includes("category") && u.includes("search=milk"),
        ),
      ).toBe(true),
    );
  });
});
