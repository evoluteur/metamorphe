import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ModelLinks from "./ModelLinks";

afterEach(() => vi.unstubAllGlobals());

const renderLinks = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ModelLinks />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("ModelLinks", () => {
  it("shows the number of records and comments below each app", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 200,
          statusText: "",
          json: () =>
            Promise.resolve([{ id: "todo", records: 12, comments: 3 }]),
        }),
      ),
    );
    renderLinks();
    expect(await screen.findByText("12 tasks")).toBeInTheDocument();
    expect(screen.getByTitle("3 comments")).toHaveTextContent("3");
  });

  it("w/o counts (API error): only the links", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("down"))),
    );
    renderLinks();
    expect(screen.getByRole("link")).toBeInTheDocument();
    expect(screen.queryByText(/tasks/)).toBeNull();
  });
});
