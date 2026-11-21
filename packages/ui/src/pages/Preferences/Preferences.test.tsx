import { fireEvent, render, screen } from "@testing-library/react";
import Preferences from "./Preferences";

describe("Preferences", () => {
  it("switches the theme", () => {
    render(<Preferences />);
    fireEvent.click(screen.getByLabelText("Dark"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    fireEvent.click(screen.getByLabelText("Light"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
