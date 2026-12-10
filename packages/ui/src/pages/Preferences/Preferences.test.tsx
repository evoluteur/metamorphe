import { fireEvent, render as rtlRender, screen } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Preferences from "./Preferences";
import { getPageSize } from "utils/pageSize";

// - the component uses react-query (useQueryClient): render it in a provider
const render = (ui: ReactElement) => {
  const client = new QueryClient();
  return rtlRender(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

describe("Preferences", () => {
  it("switches the theme", () => {
    render(<Preferences />);
    fireEvent.click(screen.getByLabelText("Dark"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    fireEvent.click(screen.getByLabelText("Light"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("sets the number of records per page (saved in the browser)", () => {
    render(<Preferences />);
    fireEvent.click(screen.getByLabelText("20"));
    expect(getPageSize()).toBe(20);
    expect(screen.getByLabelText("20")).toBeChecked();
    fireEvent.click(screen.getByLabelText("50"));
    expect(getPageSize()).toBe(50);
  });
});
