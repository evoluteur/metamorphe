import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Tags from "./Tags";
import { resetSession, setSession } from "utils/session";

const calls: { url: string; method?: string; body?: string }[] = [];

// - fake server: the tags of todo 3 (or an error)
const mockFetch = (initial: string[], status = 200) => {
  calls.length = 0;
  let tags = [...initial];
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      calls.push({ url, method: options.method, body: options.body as string });
      if (options.method === "POST") {
        tags = [...tags, JSON.parse(options.body as string).name].sort();
      } else if (options.method === "DELETE") {
        const name = decodeURIComponent(url.split("/tags/")[1]);
        tags = tags.filter((t) => t !== name);
      }
      const data = url.includes("todo/tags")
        ? tags.map((name) => ({ name, count: 1 }))
        : tags;
      return Promise.resolve({
        ok: status < 400,
        status,
        statusText: "",
        json: () => Promise.resolve(status < 400 ? data : { error: "x" }),
      } as Response);
    }),
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
  resetSession();
});

const renderTags = (role: "editor" | "viewer") => {
  setSession({
    authEnabled: true,
    user: { id: 1, email: "a@b.c", role },
    role,
  });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Tags entity="todo" id={3} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe("Tags", () => {
  it("shows the tags as links to the records w/ the tag", async () => {
    mockFetch(["home", "urgent"]);
    renderTags("viewer");
    const link = await screen.findByText("urgent");
    expect(link.getAttribute("href")).toMatch(/\/todo\/list\?_tag=urgent$/);
    // - viewers can't change them
    expect(screen.queryByLabelText("Add tag")).toBeNull();
    expect(screen.queryByLabelText("Remove tag urgent")).toBeNull();
  });

  it("lets editors add and remove tags", async () => {
    mockFetch(["home"]);
    renderTags("editor");
    await screen.findByText("home");
    const input = screen.getByLabelText("Add tag");
    fireEvent.change(input, { target: { value: " work " } });
    fireEvent.submit(input);
    await screen.findByText("work");
    expect(calls.find((c) => c.method === "POST")?.body).toBe(
      JSON.stringify({ name: "work" }),
    );

    fireEvent.click(screen.getByLabelText("Remove tag home"));
    await waitFor(() => expect(screen.queryByText("home")).toBeNull());
    expect(calls.some((c) => c.method === "DELETE")).toBe(true);
  });

  it("is hidden when tags are not available", async () => {
    mockFetch([], 404);
    const { container } = renderTags("editor");
    await waitFor(() => expect(calls.length).toBe(1));
    expect(container.querySelector(".evo-tags")).toBeNull();
  });
});
