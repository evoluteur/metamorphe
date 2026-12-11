import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { getModel } from "utils/moMa";
import ManyFieldsDrawer from "./ManyFieldsDrawer";

const renderDrawer = () => {
  const model = getModel("todo")!;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ManyFieldsDrawer model={model} onClose={() => {}} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return model;
};

describe("ManyFieldsDrawer", () => {
  it("has a row per field w/ its label and inMany", () => {
    const model = renderDrawer();
    const labels = screen.getAllByRole("textbox");
    expect(labels).toHaveLength(model.fields.length);
    expect(labels[0]).toHaveValue(model.fields[0].label);
    const checks = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(checks.map((c) => c.checked)).toEqual(
      model.fields.map((f) => !!f.inMany),
    );
  });

  it("can't save w/o any field shown", () => {
    renderDrawer();
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toBeEnabled();
    (screen.getAllByRole("checkbox") as HTMLInputElement[])
      .filter((c) => c.checked)
      .forEach((c) => fireEvent.click(c));
    expect(save).toBeDisabled();
    expect(screen.getByText("Show at least one field.")).toBeInTheDocument();
  });
});
