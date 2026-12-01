// Chat w/ Claude: questions on the data, changes (proposed, then
// confirmed), new apps. The API calls Claude w/ the tools of the MCP
// server, as the logged-in user. The conversation stays in the browser
// (sessionStorage) until "New chat".
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { lcRead, lcWrite } from "utils/localStorage";
import { useLocation, useNavigate } from "react-router-dom";
import { useChat } from "dao/queries";
import { i18n_chat as i18n } from "i18n/i18n";
import chatText from "utils/chatText";
import Alert from "components/ui/Alert/Alert";
import Button from "components/ui/Button/Button";
import Spinner from "components/ui/Spinner/Spinner";
import {
  closeChat,
  openChat,
  setChatMode,
  useChatPanel,
} from "utils/chatPanel";
import { chatUiActions, runChatUiAction } from "utils/chatUi";
import type { ChatBlock, ChatMessage, ChatUiAction } from "types/api";

import "./Chat.scss";

const storageKey = "evol-chat";

const loadChat = (): ChatMessage[] => {
  try {
    const list = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const saveChat = (messages: ChatMessage[]) => {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(messages));
  } catch {
    // - no storage: the chat is kept until the page is left
  }
};

// #region ----- From messages to what is shown -------------------------

export type ChatItem =
  | { kind: "user" | "assistant"; text: string; key: string }
  | {
      kind: "tool";
      key: string;
      // - id of the tool call
      id: string;
      name: string;
      input: Record<string, unknown>;
      result?: unknown;
      isError?: boolean;
      // - a change proposed in the last answer (Confirm / Cancel)
      pending?: boolean;
    };

const parse = (s: string) => {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
};

// - the answer to one proposal (Confirm / Cancel) ends w/ its reference
const refRegex = / ?\[ref:([\w-]+)\]/g;
export const proposalRef = (toolUseId: string) => ` [ref:${toolUseId}]`;
const refsOf = (text: string) =>
  [...text.matchAll(refRegex)].map((match) => match[1]);
// - the message w/o its references (as shown)
const withoutRefs = (text: string) => text.replace(refRegex, "");

// - a tool call w/o "confirm": the same proposal when called again
const callKey = (name: string, input: Record<string, unknown>) => {
  const rest = { ...input };
  delete rest.confirm;
  return name + JSON.stringify(rest);
};

export function chatItems(messages: ChatMessage[]): ChatItem[] {
  const results: Record<string, { result: unknown; isError?: boolean }> = {};
  messages.forEach((m) => {
    if (m.role === "user" && Array.isArray(m.content)) {
      m.content.forEach((b) => {
        if (b.type === "tool_result") {
          results[b.tool_use_id] = {
            result: parse(b.content),
            isError: b.is_error,
          };
        }
      });
    }
  });
  // - proposals stay open until the user answers them (Confirm / Cancel of
  //   each one), types another message, or Claude calls the tool again
  let lastAsk = -1;
  const answeredRefs = new Set<string>();
  const lastCall: Record<string, number> = {};
  messages.forEach((m, i) => {
    if (m.role === "user" && typeof m.content === "string") {
      const refs = refsOf(m.content);
      if (refs.length) refs.forEach((r) => answeredRefs.add(r));
      else lastAsk = i;
    } else if (m.role === "assistant" && Array.isArray(m.content)) {
      m.content.forEach((b) => {
        if (b.type === "tool_use") lastCall[callKey(b.name, b.input)] = i;
      });
    }
  });
  const answered = messages[messages.length - 1]?.role === "assistant";
  const items: ChatItem[] = [];
  messages.forEach((m, i) => {
    const blocks: ChatBlock[] =
      typeof m.content === "string"
        ? [{ type: "text", text: m.content }]
        : m.content;
    blocks.forEach((b, j) => {
      const key = `${i}-${j}`;
      const text = b.type === "text" ? withoutRefs(b.text) : "";
      if (b.type === "text" && text.trim()) {
        items.push({ kind: m.role, text, key });
      } else if (b.type === "tool_use") {
        const r = results[b.id];
        const proposed =
          !!r &&
          !r.isError &&
          (r.result as { proposed?: boolean })?.proposed === true;
        items.push({
          kind: "tool",
          key,
          id: b.id,
          name: b.name,
          input: b.input || {},
          result: r?.result,
          isError: r?.isError,
          pending:
            proposed &&
            answered &&
            i > lastAsk &&
            !answeredRefs.has(b.id) &&
            lastCall[callKey(b.name, b.input)] === i,
        });
      }
    });
  });
  return items;
}
// #endregion

// - numbers of a chart (rows { label, value }) as bars
const ChartBars = ({
  rows,
}: {
  rows: { label: unknown; value: unknown }[];
}) => {
  const max = Math.max(1, ...rows.map((r) => Number(r.value) || 0));
  return (
    <div className="evo-chat-bars">
      {rows.slice(0, 30).map((r, i) => (
        <div key={i} className="evo-chat-bar">
          <span className="evo-chat-bar-label">{String(r.label ?? "-")}</span>
          <span className="evo-chat-bar-track">
            <span
              className="evo-chat-bar-fill"
              style={{ width: `${((Number(r.value) || 0) / max) * 100}%` }}
            />
          </span>
          <span className="evo-chat-bar-value">{String(r.value)}</span>
        </div>
      ))}
    </div>
  );
};

const ToolItem = ({ item }: { item: Extract<ChatItem, { kind: "tool" }> }) => {
  const object = item.input.object ? ` · ${String(item.input.object)}` : "";
  const isChart =
    item.name === "chart" && Array.isArray(item.result) && !item.isError;
  return (
    <div className={"evo-chat-tool" + (item.isError ? " error" : "")}>
      <details>
        <summary>{i18n.tool.replace("{0}", item.name + object)}</summary>
        <pre>
          {JSON.stringify({ input: item.input, result: item.result }, null, 2)}
        </pre>
      </details>
      {isChart && (
        <ChartBars rows={item.result as { label: unknown; value: unknown }[]} />
      )}
    </div>
  );
};

// - icons of the panel mode (the one to switch to)
const DockIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <rect
      x="1.5"
      y="2.5"
      width="13"
      height="11"
      rx="1.5"
      fill="none"
      stroke="currentColor"
    />
    <rect x="9" y="3" width="5" height="10" fill="currentColor" />
  </svg>
);
const FloatIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <rect
      x="1.5"
      y="2.5"
      width="13"
      height="11"
      rx="1.5"
      fill="none"
      stroke="currentColor"
    />
    <rect x="8" y="5" width="5" height="6" rx="1" fill="currentColor" />
  </svg>
);

// - panel controls: switch inline/floating, close
const PanelActions = () => {
  const { mode } = useChatPanel();
  const next = mode === "inline" ? "floating" : "inline";
  return (
    <>
      <button
        type="button"
        className="evo-chat-icon"
        aria-label={i18n[next]}
        title={i18n[next]}
        onClick={() => setChatMode(next)}
      >
        {next === "inline" ? <DockIcon /> : <FloatIcon />}
      </button>
      <button
        type="button"
        className="evo-chat-icon evo-chat-close"
        aria-label={i18n.close}
        title={i18n.close}
        onClick={closeChat}
      >
        ×
      </button>
    </>
  );
};

// - a proposed create or update, as a form filled in (null: other tools)
const formAction = (item: ChatItem): ChatUiAction | null => {
  if (item.kind !== "tool") return null;
  const { object, id, values } = item.input as {
    object?: string;
    id?: string | number;
    values?: Record<string, unknown>;
  };
  if (!object || !values) return null;
  if (item.name === "record_create") {
    return { ui: "form", object, id: null, values };
  }
  if (item.name === "record_update" && id != null) {
    return { ui: "form", object, id: String(id), values };
  }
  return null;
};

export interface ChatProps {
  /** In the side panel (not the /chat page) */
  panel?: boolean;
}

// - height of the message box (drag its top edge), kept in the browser
const boxHeightKey = "chat-box-height";
const minBoxHeight = 44;
const maxBoxHeight = () => Math.round(window.innerHeight * 0.6);
const readBoxHeight = (): number | null => {
  try {
    const h = Number(lcRead(boxHeightKey));
    return h >= minBoxHeight ? h : null;
  } catch {
    return null;
  }
};
const saveBoxHeight = (h: number) => {
  try {
    lcWrite(boxHeightKey, String(h));
  } catch {
    // - no localStorage: not kept
  }
};

const Chat = ({ panel = false }: ChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>(loadChat);
  const [text, setText] = useState("");
  const chat = useChat();
  const navigate = useNavigate();
  const location = useLocation();
  const endRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const [boxHeight, setBoxHeight] = useState<number | null>(readBoxHeight);
  const clampHeight = (h: number) =>
    Math.round(Math.min(maxBoxHeight(), Math.max(minBoxHeight, h)));
  // - drag the top edge of the box: up for more height (the box is at the
  //   bottom of the page: no room to drag its bottom edge down)
  const onResizeStart = (e: ReactPointerEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = boxRef.current?.offsetHeight || minBoxHeight;
    let h = startH;
    const onMove = (ev: PointerEvent) => {
      h = clampHeight(startH + (startY - ev.clientY));
      setBoxHeight(h);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      saveBoxHeight(h);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  // - keyboard: arrows up/down on the edge
  const onResizeKey = (e: KeyboardEvent) => {
    const delta = e.key === "ArrowUp" ? 24 : e.key === "ArrowDown" ? -24 : 0;
    if (!delta) return;
    e.preventDefault();
    const h = clampHeight(
      (boxRef.current?.offsetHeight || minBoxHeight) + delta,
    );
    setBoxHeight(h);
    saveBoxHeight(h);
  };

  useEffect(() => {
    if (!panel) document.title = "Metamorphe - " + i18n.title;
  }, [panel]);

  useEffect(() => {
    saveChat(messages);
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, chat.isPending]);

  // - what Claude asked to show or open in the app (or a proposal in a form)
  const showInApp = (actions: ChatUiAction[], conversation = messages) => {
    if (actions.length && !panel) {
      // - leaving the chat page: the chat goes on in the side panel
      saveChat(conversation);
      openChat();
    }
    actions.forEach((a) => runChatUiAction(a, navigate));
  };

  // - answer to one proposal: its description and its reference
  const answer = (item: ChatItem, msg: string) => {
    if (item.kind !== "tool") return;
    const input = { ...item.input };
    delete input.confirm;
    let what = `${item.name} ${JSON.stringify(input)}`;
    if (what.length > 200) what = what.slice(0, 200) + "…";
    send(msg.replace("{0}", what) + proposalRef(item.id));
  };

  const send = (value: string) => {
    const msg = value.trim();
    if (!msg || chat.isPending) return;
    const before = messages;
    const next: ChatMessage[] = [...messages, { role: "user", content: msg }];
    setMessages(next);
    setText("");
    // - the page the user is looking at (not the chat page)
    const context = panel
      ? { path: location.pathname + location.search }
      : undefined;
    chat.mutate(
      { messages: next, context },
      {
        onSuccess: (answer) => {
          setMessages(answer);
          // - what Claude asked to show or open in the app
          showInApp(chatUiActions(answer, next.length), answer);
        },
        // - the message goes back in the box, to send it again
        onError: () => {
          setMessages(before);
          setText(msg);
        },
      },
    );
  };

  const onKey = (evt: KeyboardEvent<HTMLTextAreaElement>) => {
    if (evt.key === "Enter" && !evt.shiftKey) {
      evt.preventDefault();
      send(text);
    }
  };

  const items = chatItems(messages);
  const examples = [i18n.ex1, i18n.ex2, i18n.ex3];

  return (
    <div className={"evo-chat" + (panel ? " in-panel" : "")} data-testid="chat">
      <div className="evo-page-header">
        {panel ? (
          <h2 className="evo-chat-title">{i18n.title}</h2>
        ) : (
          <h1 className="page-title">{i18n.title}</h1>
        )}
        <div className="evo-chat-actions">
          {messages.length > 0 && (
            <Button
              label={i18n.newChat}
              onClick={() => {
                chat.reset();
                setMessages([]);
              }}
            />
          )}
          {panel && <PanelActions />}
        </div>
      </div>

      <div className="evo-chat-messages" aria-live="polite">
        {!items.length && (
          <div className="evo-chat-intro">
            <p>{i18n.intro}</p>
            <div className="evo-chat-examples">
              {examples.map((ex) => (
                <button key={ex} type="button" onClick={() => send(ex)}>
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}
        {items.map((item) =>
          item.kind === "tool" ? (
            <div key={item.key}>
              <ToolItem item={item} />
              {item.pending && !chat.isPending && (
                <div
                  className="evo-chat-confirm"
                  role="group"
                  aria-label={i18n.proposed}
                >
                  <Button
                    type="primary"
                    label={i18n.confirm}
                    onClick={() => answer(item, i18n.yes)}
                  />
                  {formAction(item) && (
                    <Button
                      label={i18n.editInForm}
                      onClick={() => showInApp([formAction(item)!])}
                    />
                  )}
                  <Button
                    label={i18n.cancel}
                    onClick={() => answer(item, i18n.no)}
                  />
                </div>
              )}
            </div>
          ) : (
            <div key={item.key} className={`evo-chat-msg ${item.kind}`}>
              <div className="evo-chat-who">
                {item.kind === "user" ? i18n.you : i18n.claude}
              </div>
              <div className="evo-chat-text">
                {item.kind === "user" ? item.text : chatText(item.text)}
              </div>
            </div>
          ),
        )}
        {chat.isPending && (
          <div className="evo-chat-pending">
            <Spinner message={i18n.thinking} />
          </div>
        )}
        {chat.error && <Alert message={chat.error.message} type="danger" />}
        <div ref={endRef} />
      </div>

      <form
        className="evo-chat-form"
        onSubmit={(evt) => {
          evt.preventDefault();
          send(text);
        }}
      >
        <div
          className="evo-chat-resize"
          role="separator"
          aria-orientation="horizontal"
          aria-label={i18n.resize}
          title={i18n.resize}
          tabIndex={0}
          onPointerDown={onResizeStart}
          onKeyDown={onResizeKey}
        />
        <div className="evo-chat-box">
          <textarea
            ref={boxRef}
            className="form-control"
            aria-label={i18n.placeholder}
            placeholder={i18n.placeholder}
            rows={2}
            style={boxHeight ? { height: boxHeight } : undefined}
            value={text}
            onChange={(evt) => setText(evt.target.value)}
            onKeyDown={onKey}
          />
          {/* - send: a round arrow up, inside the box (bottom right) */}
          <button
            type="submit"
            className="evo-chat-send"
            aria-label={i18n.send}
            title={i18n.send}
            disabled={!text.trim() || chat.isPending}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l-7 7 1.41 1.41L11 7.83V20h2V7.83l4.59 4.58L19 11z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
