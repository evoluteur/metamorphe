import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ModelLinks from "./ModelLinks";

const renderLinks = () =>
  render(
    <MemoryRouter>
      <ModelLinks />
    </MemoryRouter>,
  );

describe("ModelLinks", () => {
  it("shows a link to each app, w/o counts", () => {
    renderLinks();
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/apps\/todo\//),
    );
    expect(screen.queryByText(/tasks/)).toBeNull();
  });
});
