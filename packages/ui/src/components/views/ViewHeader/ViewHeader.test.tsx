import { render as rtlRender, screen } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter as Router } from "react-router-dom";

import config from "config";

import ViewHeader from "./ViewHeader";

// - the component uses react-query (useQueryClient): render it in a provider
const render = (ui: ReactElement) => {
  const client = new QueryClient();
  return rtlRender(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

const { withComments } = config;

describe("ViewHeader tests", () => {
  it("ViewHeader shows props values", async () => {
    render(
      <Router>
        <ViewHeader
          entity="x"
          id=""
          view="list"
          title="title-test"
          count={50}
          comments={2}
          text="text-test"
        />
      </Router>,
    );
    const vh = screen.queryByTestId("viewheader");
    expect(vh).toHaveTextContent("title-test");
    expect(vh).toHaveTextContent("50");
    if (withComments) {
      expect(vh).toHaveTextContent("2");
    } else {
      expect(vh).not.toHaveTextContent("2");
    }

    expect(vh).toHaveTextContent("text-test");
  });

  it("ViewHeader does not show a count of 0", async () => {
    render(
      <Router>
        <ViewHeader entity="x" id="" view="list" title="title-test" count={0} />
      </Router>,
    );
    expect(screen.getByRole("heading")).toHaveTextContent(/^title-test$/);
  });
});
