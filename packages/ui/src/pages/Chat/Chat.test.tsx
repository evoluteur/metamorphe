import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Chat, { chatItems, proposalRef } from "./Chat";
import { closeNewRecord, useNewRecord } from "utils/newRecord";
import type { ChatMessage } from "types/api";

// - a proposed change (tool w/o confirm) and the answer of Claude
const proposal: ChatMessage[] = [
  { role: "user", content: "Add a to-do: buy milk" },
  {
    role: "assistant",
    content: [
      {
        type: "tool_use",
        id: "t1",
        name: "record_create",
        input: { object: "todo", values: { title: "Buy milk" } },
      },
    ],
  },
  {
    role: "user",
    content: [
      {
        type: "tool_result",
        tool_use_id: "t1",
        content: JSON.stringify({ proposed: true, action: "create" }),
      },
    ],
  },
  {
    role: "assistant",
    content: [{ type: "text", text: "Add the to-do **Buy milk**?" }],
  },
];

const sent: ChatMessage[][] = [];
const mockFetch = (answer: (msgs: ChatMessage[]) => ChatMessage[]) => {
  sent.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn((_url: string, options: RequestInit = {}) => {
      const { messages } = JSON.parse(options.body as string);
      sent.push(messages);
      return Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () => Promise.resolve({ messages: answer(messages) }),
      } as Response);
    }),
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

const renderChat = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Chat />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("chatItems", () => {
  it("shows the texts and the tools w/ their results", () => {
    const items = chatItems(proposal);
    expect(items.map((i) => i.kind)).toEqual(["user", "tool", "assistant"]);
    const tool = items[1] as {
      result: { proposed: boolean };
      pending: boolean;
    };
    expect(tool.result.proposed).toBe(true);
    expect(tool.pending).toBe(true);
  });

  it("a proposal is no longer pending once the user answered", () => {
    const items = chatItems([...proposal, { role: "user", content: "No" }]);
    expect((items[1] as { pending: boolean }).pending).toBe(false);
  });

  it("answering one proposal keeps the others open", () => {
    const two: ChatMessage[] = [
      { role: "user", content: "Add Ann and Bob" },
      {
        role: "assistant",
        content: [
          {
            type: "tool_use",
            id: "a",
            name: "record_create",
            input: { object: "contact", values: { name: "Ann" } },
          },
          {
            type: "tool_use",
            id: "b",
            name: "record_create",
            input: { object: "contact", values: { name: "Bob" } },
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: "a",
            content: '{"proposed":true}',
          },
          {
            type: "tool_result",
            tool_use_id: "b",
            content: '{"proposed":true}',
          },
        ],
      },
      { role: "assistant", content: [{ type: "text", text: "Add them?" }] },
      { role: "user", content: "No, cancel this one: Ann" + proposalRef("a") },
      {
        role: "assistant",
        content: [{ type: "text", text: "Cancelled Ann." }],
      },
    ];
    const items = chatItems(two);
    const pending = (id: string) =>
      (
        items.find((i) => i.kind === "tool" && i.id === id) as {
          pending: boolean;
        }
      ).pending;
    expect(pending("a")).toBe(false);
    expect(pending("b")).toBe(true);
    // - the reference is not shown
    expect(
      items.some(
        (i) => i.kind === "user" && i.text === "No, cancel this one: Ann",
      ),
    ).toBe(true);
    // - a message typed by the user closes all of them
    expect(
      (
        chatItems([
          ...two,
          { role: "user", content: "never mind" },
          { role: "assistant", content: "ok" },
        ]).find((i) => i.kind === "tool" && i.id === "b") as {
          pending: boolean;
        }
      ).pending,
    ).toBe(false);
  });
});

describe("Chat", () => {
  it("sends a question and shows the answer", async () => {
    mockFetch((msgs) => [
      ...msgs,
      {
        role: "assistant",
        content: [{ type: "text", text: "You have **3** apps." }],
      },
    ]);
    renderChat();
    fireEvent.click(screen.getByText("What apps do I have?"));
    expect(await screen.findByText("3")).toBeInTheDocument();
    expect(sent[0]).toEqual([
      { role: "user", content: "What apps do I have?" },
    ]);
    expect(sessionStorage.getItem("evol-chat")).toContain("apps");
  });

  it("confirms a proposed change w/ a button", async () => {
    sessionStorage.setItem("evol-chat", JSON.stringify(proposal));
    mockFetch((msgs) => [
      ...msgs,
      { role: "assistant", content: [{ type: "text", text: "Done." }] },
    ]);
    renderChat();
    fireEvent.click(screen.getByText("Confirm"));
    await screen.findByText("Done.");
    const last = sent[0][sent[0].length - 1];
    expect(last.role).toBe("user");
    expect(last.content).toMatch(
      /^Yes, go ahead w\/ this one: record_create .*Buy milk.* \[ref:t1\]$/,
    );
    expect(screen.queryByText("Confirm")).toBeNull();
  });

  it("opens a proposed record in a form, filled in", () => {
    sessionStorage.setItem("evol-chat", JSON.stringify(proposal));
    let current: ReturnType<typeof useNewRecord> = null;
    const Probe = () => {
      current = useNewRecord();
      return null;
    };
    render(<Probe />);
    renderChat();
    act(() => {
      fireEvent.click(screen.getByText("Edit in form"));
    });
    expect(current).toMatchObject({
      entity: "todo",
      values: { title: "Buy milk" },
    });
    act(closeNewRecord);
  });

  it("puts the message back in the box on error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 503,
          statusText: "",
          json: () => Promise.resolve({ error: "The chat is not set up." }),
        } as Response),
      ),
    );
    renderChat();
    const box = screen.getByLabelText("Ask anything about your data...");
    fireEvent.change(box, { target: { value: "hello" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(
      await screen.findByText("The chat is not set up."),
    ).toBeInTheDocument();
    await waitFor(() => expect(box).toHaveValue("hello"));
  });
});
