import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ThemeSwitch from "./ThemeSwitch";
import { setTheme } from "utils/theme";

describe("ThemeSwitch", () => {
  afterEach(() => setTheme("light"));

  it("shows the sun and the moon, the current theme is pressed", () => {
    setTheme("light");
    render(<ThemeSwitch />);
    expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("changes the theme", () => {
    setTheme("light");
    render(<ThemeSwitch />);
    fireEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
