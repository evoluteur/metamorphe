import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { getModel } from "utils/moMa";
import CustomView from "./CustomView";
import type { Model } from "types/model";

const Where = () => <div data-testid="where">{useLocation().pathname}</div>;

const renderView = () => {
  const model = getModel("todo") as Model;
  render(
    <MemoryRouter initialEntries={["/todo/v/1/5"]}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <CustomView
                def={{ id: 1, label: "Card", html: "<p class='x'></p>" }}
                model={model}
                records={[{ id: 5, title: "Milk" }]}
              />
              <Where />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
  return screen.getByTestId("custom-view") as HTMLIFrameElement;
};

// - message sent by the view (from the iframe, or from somewhere else)
const fromView = (source: Window | null, data: unknown) =>
  act(() => {
    window.dispatchEvent(new MessageEvent("message", { data, source }));
  });

describe("CustomView", () => {
  it("runs the view in a sandboxed iframe w/ its html", () => {
    const frame = renderView();
    expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
    expect(frame.getAttribute("title")).toBe("Card");
    expect(frame.getAttribute("srcdoc")).toContain("<p class='x'></p>");
  });

  it("opens the record asked by the view", () => {
    const frame = renderView();
    fromView(frame.contentWindow, {
      evol: 1,
      type: "open",
      payload: { id: 7 },
    });
    expect(screen.getByTestId("where").textContent).toBe("/todo/browse/7");
  });

  it("ignores messages from elsewhere, and bad ids", () => {
    const frame = renderView();
    fromView(window, { evol: 1, type: "open", payload: { id: 7 } });
    fromView(frame.contentWindow, {
      evol: 1,
      type: "open",
      payload: { id: "../../admin" },
    });
    expect(screen.getByTestId("where").textContent).toBe("/todo/v/1/5");
  });

  it("sends the theme of the app when the view is ready", () => {
    const frame = renderView();
    expect(frame.getAttribute("srcdoc")).toContain("color-scheme:");
    const sent: { type: string; payload: { theme?: string } }[] = [];
    vi.spyOn(frame.contentWindow as Window, "postMessage").mockImplementation(
      (m: unknown) => {
        sent.push(m as { type: string; payload: { theme?: string } });
      },
    );
    fromView(frame.contentWindow, { evol: 1, type: "ready" });
    const theme = sent.find((m) => m.type === "theme");
    expect(["light", "dark"]).toContain(theme?.payload.theme);
    expect(sent.some((m) => m.type === "data")).toBe(true);
  });

  it("takes the height of the view", () => {
    const frame = renderView();
    fromView(frame.contentWindow, {
      evol: 1,
      type: "resize",
      payload: { height: 480 },
    });
    expect(frame.style.height).toBe("480px");
  });
});
