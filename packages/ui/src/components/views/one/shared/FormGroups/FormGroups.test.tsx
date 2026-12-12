import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel } from "utils/moMa";
import FormGroups from "./FormGroups";
import { storedPanel } from "utils/layout";
import type { Field, Model } from "types/model";
import type { ModelDef } from "types/api";

const calls: { url: string; method?: string; body?: unknown }[] = [];

beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      const body = options.body
        ? JSON.parse(options.body as string)
        : undefined;
      calls.push({ url, method: options.method, body });
      const model = getModel("todo");
      const data =
        options.method === "PUT"
          ? { model: { ...body }, sql: [], warnings: [], dryRun: false }
          : {
              id: "todo",
              name: "task",
              namePlural: "tasks",
              fields: model?.fields.map((f) => ({ ...f })),
              layout: model?.layout?.map(storedPanel),
            };
      return Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () => Promise.resolve(data),
      });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const Search = () => <div data-testid="search">{useLocation().search}</div>;

const renderGroups = (search = "?layout=1") => {
  const model = getModel("todo") as Model;
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/todo/browse/1" + search]}>
        <Routes>
          <Route
            path="/:entity/browse/:id"
            element={
              <>
                <FormGroups
                  model={model}
                  renderField={(f: Field) => <div key={f.id}>{f.label}</div>}
                />
                <Search />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

const fieldIds = (group: number) =>
  Array.from(
    screen
      .getByTestId("layout-group-" + group)
      .querySelectorAll(".evo-layout-fld"),
  ).map((el) => el.getAttribute("data-testid")?.replace("layout-", ""));

describe("FormGroups", () => {
  it("shows the fields in their groups (normal mode)", () => {
    renderGroups("");
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.getByText("Title")).toBeInTheDocument();
  });

  it("moves fields w/ drag and drop", () => {
    renderGroups();
    expect(fieldIds(0)).toEqual(["title", "duedate", "category"]);
    fireEvent.dragStart(screen.getByTestId("layout-title"));
    // - to the end of the 2nd group
    fireEvent.dragOver(screen.getByTestId("layout-group-1"));
    fireEvent.drop(screen.getByTestId("layout-group-1"));
    expect(fieldIds(0)).toEqual(["duedate", "category"]);
    expect(fieldIds(1)).toEqual(["priority", "complete", "title"]);
  });

  it("moves a field to a new (empty) panel, also dropped on its title", () => {
    renderGroups();
    fireEvent.click(screen.getAllByLabelText("Add a panel")[0]);
    fireEvent.keyDown(screen.getByLabelText("Name of the panel"), {
      key: "Enter",
    });
    expect(fieldIds(1)).toEqual([]);
    // - on the drop zone
    fireEvent.dragStart(screen.getByTestId("layout-title"));
    fireEvent.dragOver(screen.getByText("Drop fields here"));
    fireEvent.drop(screen.getByText("Drop fields here"));
    expect(fieldIds(1)).toEqual(["title"]);
    // - on the title of the panel
    const heading = screen
      .getByTestId("layout-group-1")
      .closest(".evol-pnl")
      ?.querySelector(".panel-heading") as HTMLElement;
    fireEvent.dragStart(screen.getByTestId("layout-duedate"));
    fireEvent.dragOver(heading);
    fireEvent.drop(heading);
    expect(fieldIds(1)).toEqual(["title", "duedate"]);
  });

  it("resizes fields w/ the keyboard", () => {
    renderGroups();
    const handle = screen.getByRole("slider", { name: "Width of Title" });
    const before = Number(handle.getAttribute("aria-valuenow"));
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBe(before - 1);
  });

  it("cancel leaves the mode w/o saving", () => {
    renderGroups();
    fireEvent.click(screen.getByText("Cancel"));
    expect(screen.getByTestId("search").textContent).toBe("");
    expect(calls).toHaveLength(0);
  });

  it("saves the layout in the model, then leaves the mode", async () => {
    renderGroups();
    const handle = screen.getByRole("slider", { name: "Width of Title" });
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    fireEvent.click(screen.getByText("Save"));
    await waitFor(() =>
      expect(screen.getByTestId("search").textContent).toBe(""),
    );
    const put = calls.find((c) => c.method === "PUT");
    expect(put?.url).toContain("meta/models/todo");
    const body = put?.body as ModelDef;
    // - widths in the layout, in columns of the grid (1 to 12)
    expect(body.layout?.[0].fields?.[0]).toEqual({
      id: "title",
      width: Number(handle.getAttribute("aria-valuenow")),
    });
    expect(body.fields.some((f) => "width" in f)).toBe(false);
  });
});
