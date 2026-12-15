import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { resetSession, setSession } from "utils/session";
import Compare from "./Compare";

const rows = [
  { id: 1, title: "Milk", duedate: null, complete: false },
  { id: 2, title: "Eggs", duedate: null, complete: true },
];

beforeEach(() =>
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () =>
          Promise.resolve(
            url.includes("/details")
              ? rows
              : /\/todo\/1(\?|$)/.test(url)
                ? rows[0]
                : [],
          ),
      }),
    ),
  ),
);
afterEach(() => {
  vi.unstubAllGlobals();
  resetSession();
});

const renderCompare = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/todo/compare?ids=1,2"]}>
        <Routes>
          <Route path="/:entity/compare" element={<Compare />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Compare", () => {
  it("edits a record from its name", async () => {
    renderCompare();
    fireEvent.click(await screen.findByRole("button", { name: /Milk/ }));
    expect(await screen.findByDisplayValue("Milk")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Open the page/ }).getAttribute("href"),
    ).toMatch(/\/todo\/edit\/1$/);
  });

  it("shows the fields w/o values", async () => {
    renderCompare();
    // - no due date in both records
    expect(
      await screen.findByRole("button", { name: /Due date/i }),
    ).toBeInTheDocument();
  });

  it("shows it to viewers", async () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "u@t.io", role: "viewer" },
      role: "viewer",
    });
    renderCompare();
    fireEvent.click(await screen.findByRole("button", { name: /Milk/ }));
    expect(
      screen.getByRole("link", { name: /Open the page/ }).getAttribute("href"),
    ).toMatch(/\/todo\/browse\/1$/);
  });
});
