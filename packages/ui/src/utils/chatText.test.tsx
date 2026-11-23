import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import chatText from "./chatText";

const show = (text: string) =>
  render(
    <MemoryRouter>
      <div data-testid="t">{chatText(text)}</div>
    </MemoryRouter>,
  );

describe("chatText", () => {
  it("renders paragraphs, bold, code and links", () => {
    show(
      "You have **3** to-dos: see [the list](/demos/todo/list).\n\nRun `npm test`.",
    );
    expect(screen.getByText("3").tagName).toBe("STRONG");
    expect(screen.getByText("the list").getAttribute("href")).toBe(
      "/demos/todo/list",
    );
    expect(screen.getByText("npm test").tagName).toBe("CODE");
  });

  it("opens other sites in a tab, and drops unsafe links", () => {
    const { container } = show(
      "[docs](https://example.com) and [x](javascript:alert(1))",
    );
    const a = screen.getByText("docs");
    expect(a.getAttribute("target")).toBe("_blank");
    expect(container.querySelectorAll("a")).toHaveLength(1);
  });

  it("never renders HTML from the text", () => {
    const { container } = show("<img src=x onerror=alert(1)> <b>hi</b>");
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(screen.getByTestId("t")).toHaveTextContent("<b>hi</b>");
  });

  it("renders lists and tables", () => {
    const { container } = show(
      "- one\n- two\n\n| Name | Count |\n|---|---|\n| Home | 3 |",
    );
    expect(container.querySelectorAll("li")).toHaveLength(2);
    expect(container.querySelector("th")).toHaveTextContent("Name");
    expect(container.querySelector("td")).toHaveTextContent("Home");
  });
});
