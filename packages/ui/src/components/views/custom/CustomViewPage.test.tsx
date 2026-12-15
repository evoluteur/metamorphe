import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setModel } from "utils/moMa";
import CustomViewPage from "./CustomViewPage";
import type { ModelInput } from "types/model";

beforeAll(() =>
  setModel({
    id: "view",
    name: "view",
    namePlural: "views",
    fields: [{ id: "label", type: "text", label: "Label", inMany: true }],
  } as ModelInput),
);

const calls: { url: string; method?: string }[] = [];
let kind = 3;
const rows = [
  { id: 1, title: "Milk", priority: 1, complete: false },
  { id: 2, title: "Eggs", priority: 2, complete: false },
];

beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      calls.push({ url, method: options.method });
      const data = url.includes("/view/")
        ? { id: 3, label: "Board", entity: "todo", kind, html: "<p></p>" }
        : url.includes("/details")
          ? rows
          : options.method === "PATCH"
            ? { id: 1 }
            : /\/view\?/.test(url)
              ? // - custom views of many records (menu of the views)
                {
                  rows:
                    url.includes("kind=eq.3") && kind === 3
                      ? [{ id: 3, label: "Board", entity: "todo", kind: 3 }]
                      : [],
                  total: 1,
                }
              : { rows, total: 2 };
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

const Where = ({ testId = "where" }: { testId?: string }) => {
  const { pathname, search } = useLocation();
  return <div data-testid={testId}>{pathname + search}</div>;
};

const renderPage = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="/:entity/v/:viewId"
            element={
              <>
                <CustomViewPage />
                <Where />
              </>
            }
          />
          <Route path="/view/edit/:id" element={<Where testId="edit-page" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

// - message of the view; the replies it gets back
const fromView = async (type: string, payload: unknown) => {
  const frame = (await screen.findByTestId("custom-view")) as HTMLIFrameElement;
  const win = frame.contentWindow as Window;
  const replies: { payload: Record<string, unknown> }[] = [];
  vi.spyOn(win, "postMessage").mockImplementation((m: unknown) => {
    const msg = m as { type?: string; payload: Record<string, unknown> };
    if (msg.type === "reply") replies.push(msg);
  });
  act(() => {
    window.dispatchEvent(
      new MessageEvent("message", {
        source: win,
        data: { evol: 1, type, payload },
      }),
    );
  });
  return replies;
};

describe("CustomViewPage", () => {
  it("shows the records of the list in a Many view, and gets others", async () => {
    kind = 3;
    renderPage("/todo/v/3?search=milk");
    await screen.findByTestId("custom-view");
    expect(screen.getByText("Board")).toBeTruthy();
    // - the shell of List and Cards: the filters bar, w/ the search
    expect(screen.getByTestId("filtersbar")).toBeTruthy();
    expect(
      (screen.getByRole("searchbox", { name: "Search..." }) as HTMLInputElement)
        .value,
    ).toBe("milk");
    const list = calls.find((c) => c.url.includes("/todo?"));
    expect(list?.url).toContain("search=milk");
    await fromView("query", {
      query: { search: "eggs", page: 2, nope: "x", order: "title.desc;drop" },
    });
    expect(screen.getByTestId("where").textContent).toBe(
      "/todo/v/3?search=eggs&page=2",
    );
  });

  it("has the actions of List and Cards in a Many view", async () => {
    kind = 3;
    renderPage("/todo/v/3?search=milk");
    await screen.findByTestId("custom-view");
    expect(await screen.findByRole("link", { name: "New task" })).toBeTruthy();
    fireEvent.click(screen.getByLabelText("More actions"));
    expect(screen.getByRole("menuitem", { name: /Designer/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: /Export/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "CSV data" }));
    await waitFor(() =>
      expect(calls.find((c) => c.url.includes("format=csv"))?.url).toContain(
        "search=milk",
      ),
    );
  });

  it("has Designer > Edit this view in a Many view", async () => {
    kind = 3;
    renderPage("/todo/v/3");
    await screen.findByTestId("custom-view");
    fireEvent.click(await screen.findByLabelText("More actions"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Designer/ }));
    expect(
      screen.queryByRole("menuitem", { name: "List and Cards fields" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit this view" }));
    expect((await screen.findByTestId("edit-page")).textContent).toBe(
      "/view/edit/3",
    );
  });

  it("does not have them in a Handful view", async () => {
    kind = 2;
    renderPage("/todo/v/3?ids=1,2");
    await screen.findByTestId("custom-view");
    expect(screen.queryByRole("link", { name: "New task" })).toBeNull();
    expect(screen.queryByLabelText("More actions")).toBeNull();
  });

  it("changes the records it shows, not others", async () => {
    kind = 3;
    renderPage("/todo/v/3");
    const ok = await fromView("update", {
      req: 1,
      id: 2,
      values: { complete: true },
    });
    await waitFor(() => expect(ok.length).toBe(1));
    expect(ok[0].payload.result).toEqual({ saved: true });
    expect(calls.find((c) => c.method === "PATCH")?.url).toContain("todo/2");
    const no = await fromView("update", {
      req: 2,
      id: 9,
      values: { complete: true },
    });
    await waitFor(() => expect(no.length).toBe(1));
    expect(no[0].payload.error).toBe(
      "The view can only change the record it shows.",
    );
  });

  it("shows the records checked in a Handful view", async () => {
    kind = 2;
    renderPage("/todo/v/3?ids=1,2,../x");
    await screen.findByTestId("custom-view");
    const some = calls.find((c) => c.url.includes("/details"));
    expect(some?.url).toContain("ids=1,2");
    expect(some?.url).not.toContain("x");
  });

  it("refuses a view of one record here", async () => {
    kind = 1;
    renderPage("/todo/v/3");
    expect(await screen.findByText('Custom view "3" not found.')).toBeTruthy();
  });
});
