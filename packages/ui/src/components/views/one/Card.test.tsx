import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel } from "utils/moMa";
import Card from "./Card";

const renderCard = (data: Record<string, unknown>, nbFields = 2) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Card
          entity="todo"
          fields={getModel("todo")!.fields.slice(0, nbFields)}
          data={{ id: 3, title: "Milk", ...data }}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Card", () => {
  it("shows the favorite star and the tags (links to the cards w/ a tag)", () => {
    renderCard({ _favorite: true, _tags: ["home", "urgent"] });
    expect(
      screen.getByRole("button", { name: "Remove from favorites" }),
    ).toBeInTheDocument();
    expect(screen.getByText("urgent").getAttribute("href")).toContain(
      "cards?_tag=urgent",
    );
  });

  it("w/o favorite or tags in the data: nothing", () => {
    renderCard({});
    expect(screen.queryByRole("button", { name: /favorites/ })).toBeNull();
    expect(screen.queryByText("urgent")).toBeNull();
  });

  it("shows the labels only w/ more than one field under the title", () => {
    const fields = getModel("todo")!.fields;
    const label = (i: number) => fields[i].labelShort || fields[i].label;
    const { container, unmount } = renderCard({}, 2);
    expect(container.querySelector("label")).toBeNull();
    expect(screen.getByLabelText(label(1))).toBeInTheDocument();
    unmount();
    const r = renderCard({}, 3);
    expect(r.container.querySelectorAll("label").length).toBeGreaterThan(0);
  });

  it("shows the checkbox to select the card, and marks it checked", () => {
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <Card
            entity="todo"
            fields={getModel("todo")!.fields.slice(0, 2)}
            data={{ id: 3, title: "Milk" }}
            select={<input type="checkbox" aria-label="Select" readOnly />}
            checked
          />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(
      screen.getByRole("checkbox", { name: "Select" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".panel.card-checked")).not.toBeNull();
  });
});
