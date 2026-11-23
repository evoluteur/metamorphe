// Chat w/ Claude in a panel on the right, mounted once in the app so it
// stays open while navigating. Inline (docked) or floating (over the page).
import { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import Spinner from "components/ui/Spinner/Spinner";
import { i18n_chat as i18n } from "i18n/i18n";
import { openChat, useChatPanel } from "utils/chatPanel";

import "./ChatPanel.scss";

const Chat = lazy(() => import("pages/Chat/Chat"));

/** Is the chat panel shown (not on the /chat page, which has the chat) */
export const useChatPanelShown = () => {
  const { open } = useChatPanel();
  const { pathname } = useLocation();
  return open && pathname !== "/chat";
};

// - round button at the bottom right, to open the chat
const ChatButton = () => (
  <button
    type="button"
    className="evo-chat-fab"
    aria-label={i18n.open}
    title={i18n.open}
    onClick={openChat}
  >
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.4-2.4c1 .3 2 .4 3.1.4 5.5 0 10-3.6 10-8s-4.5-8-10-8z"
      />
    </svg>
  </button>
);

const ChatPanel = () => {
  const { open, mode } = useChatPanel();
  const shown = useChatPanelShown();
  const { pathname } = useLocation();
  if (!shown) {
    // - closed: the button (not on the chat page)
    return !open && pathname !== "/chat" ? <ChatButton /> : null;
  }
  return (
    <aside className={`evo-chat-panel ${mode}`} data-testid="chat-panel">
      <Suspense fallback={<Spinner />}>
        <Chat panel />
      </Suspense>
    </aside>
  );
};

export default ChatPanel;
