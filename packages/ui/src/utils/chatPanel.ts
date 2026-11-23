// Chat w/ Claude in a panel on the right of the page (see
// components/shell/ChatPanel). It stays open while navigating.
// - inline: docked, the page gets narrower beside it
// - floating: over the page
// Open/closed and the mode are remembered in localStorage.

import { useSyncExternalStore } from "react";
import { lcRead, lcWrite } from "./localStorage";

export type ChatMode = "inline" | "floating";
export interface ChatPanelState {
  open: boolean;
  mode: ChatMode;
}

const read = (key: string) => {
  try {
    return lcRead(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    lcWrite(key, value);
  } catch {
    // - no storage: kept until the page is left
  }
};

let state: ChatPanelState = {
  open: read("chat-open") === "1",
  mode: read("chat-mode") === "floating" ? "floating" : "inline",
};
const listeners = new Set<() => void>();

const set = (next: Partial<ChatPanelState>) => {
  state = { ...state, ...next };
  write("chat-open", state.open ? "1" : "0");
  write("chat-mode", state.mode);
  listeners.forEach((l) => l());
};

export const openChat = () => set({ open: true });
export const closeChat = () => set({ open: false });
export const toggleChat = () => set({ open: !state.open });
export const setChatMode = (mode: ChatMode) => set({ mode });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Open/closed and mode of the chat panel */
export const useChatPanel = () => useSyncExternalStore(subscribe, () => state);
