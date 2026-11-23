import { afterEach, describe, expect, it } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ChatPanel from "./ChatPanel";
import { closeChat, openChat, setChatMode } from "utils/chatPanel";

const renderPanel = (path = "/") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <ChatPanel />
      </MemoryRouter>
    </QueryClientProvider>,
  );

afterEach(() => {
  act(() => {
    closeChat();
    setChatMode("inline");
  });
  localStorage.clear();
});

describe("ChatPanel", () => {
  it("opens w/ the button", async () => {
    renderPanel();
    expect(screen.queryByTestId("chat-panel")).toBeNull();
    fireEvent.click(screen.getByLabelText("Chat with Claude"));
    expect(await screen.findByTestId("chat")).toBeTruthy();
    expect(localStorage.getItem("evol-chat-open")).toBe("1");
  });

  it("switches between inline and floating", async () => {
    act(openChat);
    renderPanel();
    await screen.findByTestId("chat");
    const panel = screen.getByTestId("chat-panel");
    expect(panel.className).toContain("inline");
    fireEvent.click(screen.getByLabelText("Float over the page"));
    expect(panel.className).toContain("floating");
    expect(localStorage.getItem("evol-chat-mode")).toBe("floating");
    fireEvent.click(screen.getByLabelText("Dock beside the page"));
    expect(panel.className).toContain("inline");
  });

  it("closes", async () => {
    act(openChat);
    renderPanel();
    await screen.findByTestId("chat");
    fireEvent.click(screen.getByLabelText("Close the chat"));
    expect(screen.queryByTestId("chat-panel")).toBeNull();
    expect(screen.getByLabelText("Chat with Claude")).toBeTruthy();
  });

  it("is not shown on the chat page", () => {
    act(openChat);
    renderPanel("/chat");
    expect(screen.queryByTestId("chat-panel")).toBeNull();
    act(closeChat);
    expect(screen.queryByLabelText("Chat with Claude")).toBeNull();
  });
});
