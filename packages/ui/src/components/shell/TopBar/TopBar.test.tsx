import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import TopBar from "./TopBar";
import { resetSession, setSession } from "utils/session";

const renderBar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <TopBar />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("TopBar theme toggle", () => {
  afterEach(() => resetSession());

  it("is in the user menu (not in the bar) when logged in", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "ada@t.io", role: "admin" },
      role: "admin",
    });
    renderBar();
    expect(screen.queryByRole("button", { name: /Switch to/ })).toBeNull();
    expect(screen.getByTestId("user-menu")).toBeInTheDocument();
  });

  it("is in the bar when logins are off (no user menu)", () => {
    renderBar();
    expect(
      screen.getByRole("button", { name: /Switch to/ }),
    ).toBeInTheDocument();
  });
});
