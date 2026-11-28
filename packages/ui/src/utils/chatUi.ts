// What Claude asks the UI to do from the chat (tools ui_show and ui_form of
// the API, see packages/api/scripts/chat-ui.ts): the server checks them and
// answers { ui: ... } in the tool result; the UI does it here.

import type { ChatMessage, ChatUiAction } from "types/api";
import { openNewRecord } from "utils/newRecord";
import { evoPath } from "utils/format";

type Navigate = (path: string, options?: { state?: unknown }) => void;

/** State of the location for an edit form filled in by the chat */
export interface PrefillState {
  prefill: Record<string, unknown>;
  /** Changes for each new prefill (resets the form) */
  prefillKey: number;
}

let prefillCount = 0;

/** UI actions in the tool results of the messages (from index "from") */
export function chatUiActions(
  messages: ChatMessage[],
  from = 0,
): ChatUiAction[] {
  const actions: ChatUiAction[] = [];
  messages.slice(from).forEach((m) => {
    if (m.role !== "user" || !Array.isArray(m.content)) return;
    m.content.forEach((b) => {
      if (b.type !== "tool_result" || b.is_error) return;
      try {
        const r = JSON.parse(b.content);
        if (r?.ui === "show" || r?.ui === "form") actions.push(r);
      } catch {
        // - not JSON: not a UI action
      }
    });
  });
  return actions;
}

// - only paths of the views of the app (no links elsewhere), and of the
// - page "Graph" of the Dashboards section
const isAppPath = (path: unknown): path is string =>
  typeof path === "string" &&
  (path.startsWith(`/${evoPath}/`) || path.startsWith("/dashboards/graph/"));

/** Does what Claude asked in the UI */
export function runChatUiAction(action: ChatUiAction, navigate: Navigate) {
  if (action.ui === "show") {
    if (isAppPath(action.path)) navigate(action.path);
  } else if (action.ui === "form") {
    const { object, id, values } = action;
    if (!object) return;
    if (id == null) {
      openNewRecord(object, values);
    } else {
      const state: PrefillState = {
        prefill: values,
        prefillKey: ++prefillCount,
      };
      navigate(
        `/${evoPath}/${encodeURIComponent(object)}/edit/${encodeURIComponent(id)}`,
        { state },
      );
    }
  }
}
