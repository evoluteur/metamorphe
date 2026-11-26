import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import RowFavorite from "./RowFavorite";

afterEach(() => vi.unstubAllGlobals());

const renderStar = (value: boolean) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RowFavorite entity="todo" id={3} value={value} />
    </QueryClientProvider>,
  );

describe("RowFavorite", () => {
  it("shows the favorite from the list", () => {
    renderStar(true);
    expect(
      screen.getByRole("button", { name: "Remove from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("adds the record to the favorites", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () => Promise.resolve({ favorite: true }),
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    renderStar(false);
    fireEvent.click(screen.getByRole("button", { name: "Add to favorites" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Remove from favorites" }),
      ).toBeInTheDocument(),
    );
    const [url, opts] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toContain("todo/3/favorite");
    expect(opts.method).toBe("POST");
  });
});
