import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel, setModel } from "utils/moMa";
import CustomViewOne from "./CustomViewOne";
import type { Model, ModelInput, RecordData } from "types/model";

// - the model "view" (only what the test needs)
beforeAll(() =>
  setModel({
    id: "view",
    name: "view",
    namePlural: "views",
    fields: [
      { id: "label", type: "text", label: "Label", inMany: true },
      { id: "entity", type: "text", label: "Object" },
    ],
  } as ModelInput),
);

const calls: { url: string; method?: string; body?: unknown }[] = [];
let saveMode = 1;

beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      const body = options.body
        ? JSON.parse(options.body as string)
        : undefined;
      calls.push({ url, method: options.method, body });
      const data = url.includes("/view/")
        ? { id: 1, label: "Card", entity: "todo", saveMode, html: "<p></p>" }
        : { id: 5, ...body };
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

const record: RecordData = {
  id: 5,
  title: "Milk",
  priority: { id: 1, name: "1 - ASAP" },
  complete: false,
};

const renderOne = (
  props: Partial<Parameters<typeof CustomViewOne>[0]> = {},
) => {
  const handlers = {
    onValuesChange: vi.fn(),
    onSave: vi.fn(),
    onReset: vi.fn(),
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CustomViewOne
          viewId="1"
          model={getModel("todo") as Model}
          record={record}
          data={record}
          {...handlers}
          {...props}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return handlers;
};

// - the view asks for a change; resolves w/ the reply sent to the view
const update = async (id: unknown, values: unknown) => {
  const frame = (await screen.findByTestId("custom-view")) as HTMLIFrameElement;
  const win = frame.contentWindow as Window;
  const replies: unknown[] = [];
  vi.spyOn(win, "postMessage").mockImplementation((m: unknown) => {
    if ((m as { type?: string }).type === "reply") replies.push(m);
  });
  act(() => {
    window.dispatchEvent(
      new MessageEvent("message", {
        source: win,
        data: { evol: 1, type: "update", payload: { req: 1, id, values } },
      }),
    );
  });
  await waitFor(() => expect(replies.length).toBe(1));
  return (replies[0] as { payload: Record<string, unknown> }).payload;
};

describe("CustomViewOne", () => {
  it("saves the changes of the view at once", async () => {
    saveMode = 1;
    renderOne();
    const reply = await update(5, { complete: true, nope: 1 });
    expect(reply).toEqual({ req: 1, result: { saved: true } });
    const patch = calls.find((c) => c.method === "PATCH");
    expect(patch?.url).toContain("todo/5");
    expect(patch?.body).toEqual({ complete: true });
    expect(screen.queryByText("Save")).toBeNull();
  });

  it("refuses another record and invalid values", async () => {
    saveMode = 1;
    renderOne();
    const other = await update(6, { complete: true });
    expect(other.error).toBe("The view can only change the record it shows.");
    expect(calls.some((c) => c.method === "PATCH")).toBe(false);
  });

  it("refuses invalid values, w/ the invalid fields", async () => {
    saveMode = 1;
    renderOne();
    const reply = await update(5, { title: "" });
    expect(String(reply.error)).toContain("Incomplete");
    expect(reply.invalids).toHaveProperty("title");
    expect(calls.some((c) => c.method === "PATCH")).toBe(false);
  });

  it("keeps the changes until Save (saveMode 2)", async () => {
    saveMode = 2;
    const { onValuesChange } = renderOne();
    const reply = await update(5, { priority: 2 });
    expect(reply).toEqual({ req: 1, result: { saved: false } });
    expect(onValuesChange).toHaveBeenCalledWith({
      priority: { id: 2, name: "2 - Urgent" },
    });
    expect(calls.some((c) => c.method === "PATCH")).toBe(false);
    expect(screen.getByText("Save")).toBeTruthy();
    expect(screen.getByText("Cancel")).toBeTruthy();
  });
});
