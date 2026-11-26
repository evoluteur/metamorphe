import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OpenApi from "./OpenApi";

afterEach(() => vi.unstubAllGlobals());

const renderPage = () => {
  const fetchMock = vi.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      statusText: "",
      json: () =>
        Promise.resolve({
          openapi: "3.1.0",
          paths: { "/todo": {}, "/todo/{id}": {} },
        }),
    }),
  );
  vi.stubGlobal("fetch", fetchMock);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <OpenApi />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return fetchMock;
};

describe("OpenApi page", () => {
  it("gets the spec of all the objects, and shows its size", async () => {
    const fetchMock = renderPage();
    expect(await screen.findByText("1 objects, 2 paths")).toBeInTheDocument();
    const url = (fetchMock.mock.calls[0] as unknown as [string])[0];
    expect(url).toContain("openapi.json");
    expect(url).not.toContain("models=");
  });

  it("w/o objects: asks to select some", async () => {
    renderPage();
    fireEvent.click(screen.getByText("None"));
    await waitFor(() =>
      expect(
        screen.getByText("Select at least one object."),
      ).toBeInTheDocument(),
    );
  });

  it("a checkbox for all the objects of a section", async () => {
    renderPage();
    const sectionBox = screen.getAllByRole("checkbox")[0];
    expect(sectionBox).toBeChecked();
    fireEvent.click(sectionBox);
    await waitFor(() =>
      expect(
        screen.getByText("Select at least one object."),
      ).toBeInTheDocument(),
    );
    fireEvent.click(sectionBox);
    expect(sectionBox).toBeChecked();
  });

  it("a click on the name of a section checks or unchecks its objects", async () => {
    renderPage();
    const sectionBox = screen.getAllByRole("checkbox")[0];
    fireEvent.click(screen.getByText("Demos"));
    expect(sectionBox).not.toBeChecked();
    fireEvent.click(screen.getByText("Demos"));
    expect(sectionBox).toBeChecked();
  });
});
