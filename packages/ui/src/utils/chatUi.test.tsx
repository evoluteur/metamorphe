import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { chatUiActions, runChatUiAction } from "./chatUi";
import { closeNewRecord, useNewRecord } from "./newRecord";
import { valuesToRecord } from "dao/mapping";
import { getModel } from "utils/moMa";
import One from "components/views/one/One";
import type { ChatMessage } from "types/api";

const result = (content: unknown, is_error = false): ChatMessage => ({
  role: "user",
  content: [
    {
      type: "tool_result",
      tool_use_id: "t",
      content: JSON.stringify(content),
      is_error,
    },
  ],
});

afterEach(() => {
  act(closeNewRecord);
  vi.unstubAllGlobals();
});

describe("chatUiActions", () => {
  it("finds the UI actions in the tool results (from an index)", () => {
    const msgs: ChatMessage[] = [
      result({ ui: "show", path: "/apps/todo/list" }),
      { role: "user", content: "hi" },
      result({ total: 3 }),
      result({ ui: "form", object: "todo", id: null, values: {} }),
      result({ ui: "show", path: "/apps/x/list" }, true),
    ];
    expect(chatUiActions(msgs, 1)).toEqual([
      { ui: "form", object: "todo", id: null, values: {} },
    ]);
    expect(chatUiActions(msgs)).toHaveLength(2);
  });
});

describe("runChatUiAction", () => {
  it("shows views of the app only", () => {
    const navigate = vi.fn();
    runChatUiAction({ ui: "show", path: "/apps/todo/list?a=1" }, navigate);
    runChatUiAction({ ui: "show", path: "https://evil.com" }, navigate);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/apps/todo/list?a=1");
    // - and the page "Graph" of the Dashboards section
    runChatUiAction(
      { ui: "show", path: "/dashboards/graph/organizer/todo/category" },
      navigate,
    );
    runChatUiAction({ ui: "show", path: "/users" }, navigate);
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(navigate).toHaveBeenLastCalledWith(
      "/dashboards/graph/organizer/todo/category",
    );
  });

  it("opens the new record panel w/ the values", () => {
    let current: ReturnType<typeof useNewRecord> = null;
    const Probe = () => {
      current = useNewRecord();
      return null;
    };
    render(<Probe />);
    act(() =>
      runChatUiAction(
        { ui: "form", object: "todo", id: null, values: { title: "Milk" } },
        vi.fn(),
      ),
    );
    expect(current).toMatchObject({
      entity: "todo",
      values: { title: "Milk" },
    });
  });

  it("opens the edit view of a record w/ the values in its state", () => {
    const navigate = vi.fn();
    runChatUiAction(
      { ui: "form", object: "todo", id: "3", values: { title: "b" } },
      navigate,
    );
    const [path, options] = navigate.mock.calls[0];
    expect(path).toBe("/apps/todo/edit/3");
    expect(options.state.prefill).toEqual({ title: "b" });
  });
});

describe("prefilled form", () => {
  it("lov ids get their names from the list", () => {
    const m = getModel("todo");
    const r = valuesToRecord(m?.fields, { title: "x", category: 2 });
    expect(r).toEqual({ title: "x", category: { id: 2, name: "Work" } });
  });

  it("a new record shows the values of the chat", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({}),
        } as Response),
      ),
    );
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <One entity="todo" id="0" prefill={{ title: "Buy milk" }} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByDisplayValue("Buy milk")).toBeTruthy();
  });
});
