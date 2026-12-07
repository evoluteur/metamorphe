import { fireEvent, render, screen } from "@testing-library/react";
import Preferences from "./Preferences";
import { getPageSize } from "utils/pageSize";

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
