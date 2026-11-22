import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MassUpdate from "./MassUpdate";
import { i18n_massUpdate as i18n } from "i18n/i18n";

const calls: { url: string; method?: string; body?: unknown }[] = [];

beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      calls.push({
        url,
        method: options.method,
        body: options.body ? JSON.parse(options.body as string) : undefined,
      });
      const posted = options.body ? JSON.parse(options.body as string) : {};
      const data = posted.preview
        ? {
            rows: [
              {
                id: 1,
                title: "Buy milk",
                current: "Buy milk",
                proposed: "BUY MILK",
              },
            ],
          }
        : options.method === "POST"
          ? { count: 3 }
          : [{ id: 1, _full_count: 3 }];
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

const renderView = (search = "") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/todo/massupdate" + search]}>
        <Routes>
          <Route path="/:entity/massupdate" element={<MassUpdate />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("MassUpdate view", () => {
  it("shows the filters bar and the number of matching records", async () => {
    renderView("?priority=in.1");
    expect(screen.getByTestId("filtersbar")).toBeTruthy();
    expect(
      await screen.findByText("3 of 3 tasks (100%) match the filters"),
    ).toBeTruthy();
  });

  it("applies an operation to the filtered records after confirmation", async () => {
    renderView("?priority=in.1");
    await screen.findByText("3 of 3 tasks (100%) match the filters");
    fireEvent.change(screen.getByLabelText(i18n.operation), {
      target: { value: "upper" },
    });
    const btn = screen.getByRole("button", { name: /Update 3 tasks/ });
    fireEvent.click(btn);
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() =>
      expect(calls.some((c) => c.method === "POST")).toBe(true),
    );
    const post = calls.find((c) => c.method === "POST")!;
    expect(post.url).toContain("todo/massupdate");
    expect(post.url).toContain("priority=in.1");
    expect(post.body).toMatchObject({ field: "title", op: "upper" });
  });

  it("previews the first records w/ current and new values", async () => {
    renderView();
    await screen.findByText("3 of 3 tasks (100%) match the filters");
    fireEvent.change(screen.getByLabelText(i18n.operation), {
      target: { value: "upper" },
    });
    const table = await screen.findByTestId("massupdate-preview");
    expect(table.textContent).toContain(i18n.change);
    expect(table.textContent).toContain("1 will change");
    expect(table.textContent).toContain("BUY MILK");
    const post = calls.find((c) => (c.body as { preview?: boolean })?.preview);
    expect(post?.body).toMatchObject({
      field: "title",
      op: "upper",
      preview: true,
    });
  });

  it("shows the records before the update is configured, w/o changes", async () => {
    renderView();
    const table = await screen.findByTestId("massupdate-preview");
    expect(table.textContent).toContain("Buy milk");
    expect(table.textContent).not.toContain("→");
    fireEvent.change(screen.getByLabelText(i18n.operation), {
      target: { value: "upper" },
    });
    await waitFor(() => expect(table.textContent).toContain("→"));
  });

  it("needs a value to set one", async () => {
    renderView();
    await screen.findByText("3 of 3 tasks (100%) match the filters");
    const btn = screen.getByRole("button", { name: /Update 3 tasks/ });
    expect((btn as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(i18n.value), {
      target: { value: "Hello" },
    });
    expect((btn as HTMLButtonElement).disabled).toBe(false);
  });
});
