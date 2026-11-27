import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MapTable from "./MapTable";

afterEach(() => vi.unstubAllGlobals());

const tables = [
  { table: "customers", type: "table", readOnly: false, models: [] },
  { table: "todo", type: "table", readOnly: false, models: ["todo"] },
];
const proposal = {
  model: {
    id: "customers",
    title: "Customers",
    name: "customer",
    namePlural: "customers",
    table: "customers",
    pKey: "customer_id",
    titleField: "full_name",
    fields: [
      {
        id: "full_name",
        type: "text",
        label: "Full name",
        column: "full_name",
      },
      {
        id: "country_id",
        type: "lov",
        label: "Country",
        column: "country_id",
        lovTable: "country",
        lovColumn: "name",
      },
    ],
  },
  warnings: ["Columns not mapped (type not supported): photo (bytea)."],
};

const answer = (data: unknown) =>
  Promise.resolve({
    ok: true,
    status: 200,
    statusText: "",
    json: () => Promise.resolve(data),
  });

const renderPage = () => {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    if (url.includes("meta/db/tables/customers/model")) return answer(proposal);
    if (url.includes("meta/db/tables")) return answer(tables);
    if (url.includes("meta/models") && init?.method === "POST")
      return answer({
        model: JSON.parse(init.body as string),
        sql: [
          "ALTER TABLE customers ADD COLUMN IF NOT EXISTS created_by integer;",
        ],
        warnings: [],
        dryRun: url.includes("dryRun"),
      });
    return answer(null);
  });
  vi.stubGlobal("fetch", fetchMock);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <MapTable />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return fetchMock;
};

describe("MapTable page", () => {
  it("lists the tables, mapped ones apart", async () => {
    renderPage();
    expect(
      await screen.findByRole("option", { name: "customers" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "todo — used by todo" }),
    ).toBeInTheDocument();
  });

  it("shows the proposed model, and checks the changes to the database", async () => {
    const fetchMock = renderPage();
    await screen.findByRole("option", { name: "customers" });
    fireEvent.change(screen.getByLabelText("Table"), {
      target: { value: "customers" },
    });
    expect(await screen.findByDisplayValue("Full name")).toBeInTheDocument();
    expect(screen.getByText("list of country")).toBeInTheDocument();
    expect(screen.getByText(/photo \(bytea\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByText("Check"));
    expect(
      await screen.findByText(/Changes to the database/),
    ).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(
      ([, init]) => (init as RequestInit | undefined)?.method === "POST",
    )!;
    expect(post[0]).toContain("dryRun");
    const body = JSON.parse((post[1] as RequestInit).body as string);
    expect(body).toMatchObject({
      id: "customers",
      table: "customers",
      pKey: "customer_id",
    });
  });
});
