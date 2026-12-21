import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Many from "./Many";

const mockList = (page: unknown) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () => Promise.resolve(page),
      }),
    ),
  );

const renderList = (search = "") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/todo/list" + search]}>
        <Routes>
          <Route path="/:entity/:view" element={<Many />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

afterEach(() => vi.unstubAllGlobals());

describe("Many: number of records", () => {
  it("filtered: the pill is 'matching / all', w/o text", async () => {
    mockList({
      rows: [
        { id: 1, title: "a" },
        { id: 2, title: "ab" },
      ],
      total: 2,
      totalAll: 19,
    });
    renderList("?search=a");
    expect(await screen.findByTestId("badge")).toHaveTextContent("2 / 19");
    expect(screen.queryByText(/ of /)).toBeNull();
  });

  it("not filtered: the pill is the number of records", async () => {
    mockList({ rows: [{ id: 1, title: "a" }], total: 1 });
    renderList();
    expect(await screen.findByTestId("badge")).toHaveTextContent(/^1$/);
  });
});

describe("Many: side panels of the List view", () => {
  it("are outside the list (its styles don't apply to their tables)", async () => {
    mockList({ rows: [{ id: 1, title: "a" }], total: 1 });
    const { container } = renderList();
    await screen.findByTestId("badge");
    const drawers = container.querySelectorAll("dialog.evo-drawer");
    expect(drawers.length).toBeGreaterThan(0);
    drawers.forEach((d) => expect(d.closest(".evol-many-list")).toBeNull());
  });
});
