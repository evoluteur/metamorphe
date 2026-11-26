import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { resetSession, setSession } from "utils/session";
import { getModel } from "utils/moMa";
import Collection from "./Collection";
import type { Collection as CollectionModel, Field } from "types/model";

// - jsdom has no layout: CodeMirror (json fields) measures text
Range.prototype.getClientRects = () =>
  ({
    length: 0,
    item: () => null,
    [Symbol.iterator]: [][Symbol.iterator],
  }) as unknown as DOMRectList;

const collec: CollectionModel = {
  id: "todo",
  title: "Tasks",
  object: "todo",
  column: "category",
  fields: (getModel("todo")?.fields || []).slice(0, 2) as Field[],
};

const renderCollec = (withActions: boolean) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Collection
          collecModel={collec}
          collecData={[{ id: 1, title: "Milk" }]}
          parentEntity="todo"
          parentId={3}
          withActions={withActions}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );

afterEach(resetSession);

describe("Collection", () => {
  it("adds a record in the side panel (Edit view)", () => {
    setSession({
      authEnabled: true,
      user: { id: 1, email: "u@t.io", role: "editor" },
      role: "editor",
    });
    renderCollec(true);
    fireEvent.click(screen.getByText("Add task"));
    expect(screen.getByText("New task")).toBeInTheDocument();
  });

  it("has no Add button w/o actions (Browse view)", () => {
    renderCollec(false);
    expect(screen.queryByText("Add task")).toBeNull();
  });
});
