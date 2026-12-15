import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Comments from "./Comments";
import { resetSession, setSession } from "utils/session";

const calls: { url: string; method?: string; body?: unknown }[] = [];
let comments: Record<string, unknown>[] = [];

const mockServer = () => {
  calls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      const body = options.body
        ? JSON.parse(options.body as string)
        : undefined;
      calls.push({ url, method: options.method, body });
      let data: unknown = comments;
      if (options.method === "POST") {
        comments = [
          ...comments,
          {
            id: 9,
            body: body.body,
            author: "Ada",
            created_at: "2026-11-21T10:00:00",
            can_delete: true,
          },
        ];
        data = { id: 9 };
      } else if (options.method === "PATCH") {
        const cid = Number(url.split("/").pop());
        comments = comments.map((c) =>
          c.id === cid
            ? { ...c, body: body.body, edited_at: "2026-11-21T11:00:00" }
            : c,
        );
        data = { id: cid };
      } else if (options.method === "DELETE") {
        comments = comments.filter((c) => !url.endsWith("/" + c.id));
        data = { id: 1 };
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () => Promise.resolve(data),
      });
    }),
  );
};

const renderComments = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <Comments entity="todo" id="5" />
    </QueryClientProvider>,
  );

describe("Comments", () => {
  beforeEach(() => {
    comments = [
      {
        id: 1,
        body: "First!",
        author: "Bob",
        created_at: "2026-11-20T10:00:00",
        created_by: 2,
        can_delete: false,
      },
      {
        id: 2,
        body: "Second one",
        author: "Ada",
        created_at: "2026-11-21T09:00:00",
        created_by: 1,
        can_delete: true,
        can_edit: true,
      },
    ];
    mockServer();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetSession();
  });

  it("lists the comments of the record w/ their authors", async () => {
    renderComments();
    expect(await screen.findByText("First!")).toBeInTheDocument();
    expect(screen.getByText("Second one")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(calls[0].url).toMatch(/todo\/5\/comments$/);
    expect(screen.getAllByTestId("comment")).toHaveLength(2);
    expect(screen.getByText("2 comments")).toBeInTheDocument();
  });

  it("edits a comment (author only) and flags it as edited", async () => {
    renderComments();
    await screen.findByText("Second one");
    // - only the comment of the author has an edit icon
    expect(
      screen.getAllByRole("button", { name: /Edit comment/ }),
    ).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /Edit comment/ }));
    fireEvent.change(screen.getByLabelText("Edit comment"), {
      target: { value: "Second, fixed" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("(edited)")).toBeInTheDocument();
    expect(screen.getByText("Second, fixed")).toBeInTheDocument();
    const patch = calls.find((c) => c.method === "PATCH")!;
    expect(patch.url).toMatch(/todo\/5\/comments\/2$/);
    expect(patch.body).toEqual({ body: "Second, fixed" });
  });

  it("shows an empty state", async () => {
    comments = [];
    renderComments();
    expect(await screen.findByText(/No comments yet\./)).toBeInTheDocument();
  });

  it("w/o comments, shows the form only when asked for", async () => {
    comments = [];
    renderComments();
    const link = await screen.findByRole("button", { name: "Add a comment." });
    expect(screen.queryByLabelText("Add a comment...")).toBeNull();
    fireEvent.click(link);
    expect(screen.getByLabelText("Add a comment...")).toHaveFocus();
    // - a toggle (pressing the link must not take the focus off the form,
    //   which would shrink it and move the link before the click)
    expect(fireEvent.mouseDown(link)).toBe(false);
    fireEvent.click(link);
    expect(screen.queryByLabelText("Add a comment...")).toBeNull();
    fireEvent.click(link);
    fireEvent.change(screen.getByLabelText("Add a comment..."), {
      target: { value: "Hello" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post Comment" }));
    expect(await screen.findByText("Hello")).toBeInTheDocument();
    // - w/ comments: the form is always there
    expect(screen.getByLabelText("Add a comment...")).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Add a comment." })).toBeNull();
  });

  it("has no link to add a comment when a login is needed", async () => {
    comments = [];
    setSession({ authEnabled: true, user: null, role: "viewer" });
    renderComments();
    expect(await screen.findByText("No comments yet.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add a comment." })).toBeNull();
    expect(screen.getByText("Log in to comment.")).toBeInTheDocument();
  });

  it("adds a comment", async () => {
    renderComments();
    await screen.findByText("First!");
    const button = screen.getByRole("button", { name: "Post Comment" });
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Add a comment..."), {
      target: { value: "  Nice one  " },
    });
    fireEvent.click(button);
    expect(await screen.findByText("Nice one")).toBeInTheDocument();
    const post = calls.find((c) => c.method === "POST")!;
    expect(post.url).toMatch(/todo\/5\/comments$/);
    expect(post.body).toEqual({ body: "Nice one" });
    expect(screen.getByLabelText("Add a comment...")).toHaveValue("");
  });

  it("deletes a comment after confirmation (only if allowed)", async () => {
    renderComments();
    await screen.findByText("First!");
    // - only the comment the user can delete has a delete icon
    const mine = screen.getAllByTestId("comment")[1];
    expect(
      within(screen.getAllByTestId("comment")[0]).queryByRole("button"),
    ).toBeNull();
    fireEvent.click(
      within(mine).getByRole("button", { name: /Delete comment/ }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(screen.queryByText("Second one")).not.toBeInTheDocument(),
    );
    const del = calls.find((c) => c.method === "DELETE")!;
    expect(del.url).toMatch(/todo\/5\/comments\/2$/);
  });

  it("needs a login to comment when logins are on", async () => {
    setSession({ authEnabled: true, user: null, role: "viewer" });
    renderComments();
    await screen.findByText("First!");
    expect(screen.queryByLabelText("Add a comment...")).toBeNull();
    expect(screen.getByText("Log in to comment.")).toBeInTheDocument();
  });
});
