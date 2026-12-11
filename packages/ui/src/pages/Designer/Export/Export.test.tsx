import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Export from "./Export";

afterEach(() => vi.unstubAllGlobals());

const defs = [
  { id: "todo", title: "To-Do", world: "organizer", fields: [] },
  { id: "contact", title: "Contacts", world: "organizer", fields: [] },
  { id: "evol_model", dataSource: "models", fields: [] },
];

// - answers of the API by url
const renderPage = (kind: "models" | "data") => {
  const fetchMock = vi.fn((url: string) => {
    const body = url.includes("meta/models")
      ? defs
      : url.includes("counts")
        ? [
            { id: "todo", records: 12, comments: 0 },
            { id: "contact", records: 3, comments: 0 },
          ]
        : { rows: [{ id: 1, title: "a" }], total: 1 };
    return Promise.resolve({
      ok: true,
      status: 200,
      statusText: "",
      json: () => Promise.resolve(body),
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Export kind={kind} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return fetchMock;
};

describe("Export page", () => {
  it("lists the models w/ checkboxes (not the Designer models)", async () => {
    renderPage("models");
    expect(await screen.findByLabelText("To-Do")).toBeChecked();
    expect(screen.getByLabelText("Contacts")).toBeChecked();
    expect(screen.queryByText("evol_model")).toBeNull();
    expect(screen.getByText("2 models")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Contacts"));
    expect(screen.getByText("1 models")).toBeInTheDocument();
    fireEvent.click(screen.getByText("None"));
    expect(screen.getByText("Select at least one object.")).toBeInTheDocument();
  });

  it("shows the number of records of the objects (data)", async () => {
    renderPage("data");
    expect(
      await screen.findByText("2 objects, 15 records"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/To-Do/));
    expect(screen.getByText("1 objects, 3 records")).toBeInTheDocument();
  });
});
