import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FavoriteStar from "./FavoriteStar";

const calls: { url: string; method?: string }[] = [];

// - the server answers { favorite } (or an error)
const mockFetch = (favorite: boolean, status = 200) => {
  calls.length = 0;
  let fav = favorite;
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, options: RequestInit = {}) => {
      calls.push({ url, method: options.method });
      if (options.method === "POST") fav = true;
      if (options.method === "DELETE") fav = false;
      return Promise.resolve({
        ok: status < 400,
        status,
        statusText: "",
        json: () =>
          Promise.resolve(status < 400 ? { favorite: fav } : { error: "x" }),
      } as Response);
    }),
  );
};

afterEach(() => vi.unstubAllGlobals());

const renderStar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FavoriteStar entity="todo" id="3" />
    </QueryClientProvider>,
  );

describe("FavoriteStar", () => {
  it("adds the record to the favorites, then removes it", async () => {
    mockFetch(false);
    renderStar();
    const star = await screen.findByLabelText("Add to favorites");
    expect(calls[0].url).toMatch(/todo\/3\/favorite$/);
    expect(star).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(star);
    const on = await screen.findByLabelText("Remove from favorites");
    expect(on).toHaveAttribute("aria-pressed", "true");
    expect(calls.some((c) => c.method === "POST")).toBe(true);

    fireEvent.click(on);
    await screen.findByLabelText("Add to favorites");
    expect(calls.some((c) => c.method === "DELETE")).toBe(true);
  });

  it("is hidden when favorites are not available", async () => {
    mockFetch(false, 404);
    renderStar();
    await waitFor(() => expect(calls.length).toBe(1));
    expect(screen.queryByRole("button")).toBeNull();
  });
});
