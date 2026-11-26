import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getModel } from "utils/moMa";
import Card from "./Card";

const renderCard = (data: Record<string, unknown>) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Card
          entity="todo"
          fields={getModel("todo")!.fields.slice(0, 2)}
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
});
