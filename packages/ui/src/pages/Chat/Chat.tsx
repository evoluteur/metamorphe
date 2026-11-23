// Chat w/ Claude: questions on the data, changes (proposed, then
// confirmed), new apps. The API calls Claude w/ the tools of the MCP
// server, as the logged-in user. The conversation stays in the browser
// (sessionStorage) until "New chat".
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useChat } from "dao/queries";
import { i18n_chat as i18n } from "i18n/i18n";
import chatText from "utils/chatText";
import Alert from "components/ui/Alert/Alert";
import Button from "components/ui/Button/Button";
import Spinner from "components/ui/Spinner/Spinner";
import { closeChat, setChatMode, useChatPanel } from "utils/chatPanel";
import type { ChatBlock, ChatMessage } from "types/api";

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
  // - the last answer: after the last message typed by the user
  let lastAsk = -1;
  messages.forEach((m, i) => {
    if (m.role === "user" && typeof m.content === "string") lastAsk = i;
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
      if (b.type === "text" && b.text.trim()) {
        items.push({ kind: m.role, text: b.text, key });
      } else if (b.type === "tool_use") {
        const r = results[b.id];
        const proposed =
          !!r &&
          !r.isError &&
          (r.result as { proposed?: boolean })?.proposed === true;
        items.push({
          kind: "tool",
          key,
          name: b.name,
          input: b.input || {},
          result: r?.result,
          isError: r?.isError,
          pending: proposed && answered && i > lastAsk,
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

export interface ChatProps {
  /** In the side panel (not the /chat page) */
  panel?: boolean;
}

const Chat = ({ panel = false }: ChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>(loadChat);
  const [text, setText] = useState("");
  const chat = useChat();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel) document.title = "Metamorphe - " + i18n.title;
  }, [panel]);

  useEffect(() => {
    saveChat(messages);
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, chat.isPending]);

  const send = (value: string) => {
    const msg = value.trim();
    if (!msg || chat.isPending) return;
    const before = messages;
    const next: ChatMessage[] = [...messages, { role: "user", content: msg }];
    setMessages(next);
    setText("");
    chat.mutate(next, {
      onSuccess: (answer) => setMessages(answer),
      // - the message goes back in the box, to send it again
      onError: () => {
        setMessages(before);
        setText(msg);
      },
    });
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
                    onClick={() => send(i18n.yes)}
                  />
                  <Button label={i18n.cancel} onClick={() => send(i18n.no)} />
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
        <textarea
          className="form-control"
          aria-label={i18n.placeholder}
          placeholder={i18n.placeholder}
          rows={2}
          value={text}
          onChange={(evt) => setText(evt.target.value)}
          onKeyDown={onKey}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!text.trim() || chat.isPending}
        >
          {i18n.send}
        </button>
      </form>
    </div>
  );
};

export default Chat;
