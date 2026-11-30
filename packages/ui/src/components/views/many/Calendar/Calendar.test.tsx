import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Calendar from "./Calendar";

let urls: string[] = [];

const renderAt = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/:entity/calendar" element={<Calendar />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Calendar view", () => {
  beforeEach(() => {
    urls = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (u: string) => {
        urls.push(String(u));
        return new Response(
          JSON.stringify({
            rows: [
              { id: 7, title: "Buy milk", duedate: "2026-11-30" },
              { id: 8, title: "Call mom", duedate: "2026-11-02" },
            ],
            total: 2,
          }),
        );
      }),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the records of the month in their day", async () => {
    renderAt("/todo/calendar?_month=2026-11&complete=0");
    expect(screen.getByText("November 2026")).toBeInTheDocument();
    const rec = await screen.findByText("Buy milk");
    expect(rec.closest("a")?.getAttribute("href")).toBe("/todo/browse/7");
    // - the days shown, w/ the filters (not the params of the view)
    await waitFor(() => expect(urls.length).toBeGreaterThan(0));
    const u = decodeURIComponent(urls[0]);
    expect(u).toContain("duedate=bw.2026-11-01,2026-12-06");
    expect(u).toContain("complete=0");
    expect(u).not.toContain("_month");
  });
});
