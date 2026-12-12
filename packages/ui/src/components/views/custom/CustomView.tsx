// Evolutility-UI-React :: /views/custom/CustomView.tsx

// Custom view (model "view"): its html, css and js in a sandboxed iframe
// (no same-origin: no session, no API, no network), w/ the design system and
// the bridge "evol.js" (utils/customViews). The app sends the data, the view
// sends what it asks for (open or update a record), and its height.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useNavigate } from "react-router-dom";
import { getTheme, subscribeTheme } from "utils/theme";
import {
  isViewMessage,
  safeRecordId,
  themeVars,
  viewPayload,
  viewSrcDoc,
  type ViewDef,
  type ViewPayloadExtra,
} from "utils/customViews";
import type { Model, RecordData } from "types/model";

import "./CustomView.scss";

export interface CustomViewProps {
  /** The view (html, css, js) */
  def: ViewDef;
  /** Model of the records */
  model: Model;
  /** Records shown (One: one record) */
  records: RecordData[];
  /** More data for the view (canEdit, mode, invalids) */
  extra?: ViewPayloadExtra;
  /** Change asked by the view (evol.update): resolves w/ the result sent
   *  back to the view, rejects w/ the error (message, invalids) */
  onUpdate?: (id: string, values: Record<string, unknown>) => Promise<unknown>;
  /** Other records asked by a Many view (evol.setQuery) */
  onQuery?: (query: unknown) => void;
}

// - error sent back to the view (only plain data crosses to the iframe)
const errorReply = (err: unknown) => ({
  error: err instanceof Error ? err.message : String(err),
  invalids:
    (err as { invalids?: unknown })?.invalids &&
    typeof (err as { invalids?: unknown }).invalids === "object"
      ? structuredClone((err as { invalids: unknown }).invalids)
      : null,
});

const minHeight = 120;
const maxHeight = 20000;

const send = (win: Window | null | undefined, type: string, payload: unknown) =>
  // - the iframe has an opaque origin ("null"): "*" is the only target
  win?.postMessage({ evol: 1, type, payload }, "*");

const CustomView = ({
  def,
  model,
  records,
  extra,
  onUpdate,
  onQuery,
}: CustomViewProps) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const navigate = useNavigate();
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const [height, setHeight] = useState(minHeight);
  // - theme when the view is created (later changes go by message, the
  //   iframe isn't reloaded)
  const [initialTheme] = useState(() => ({ theme, vars: themeVars() }));
  const srcDoc = useMemo(
    () =>
      viewSrcDoc(
        { html: def.html, css: def.css, js: def.js },
        window.location.origin,
        initialTheme,
      ),
    [def.html, def.css, def.js, initialTheme],
  );
  const payload = useMemo(
    () => viewPayload(model, records, extra),
    [model, records, extra],
  );
  // - latest handler of the changes (the listener isn't added again for it)
  const updater = useRef(onUpdate);
  const querier = useRef(onQuery);
  useEffect(() => {
    updater.current = onUpdate;
    querier.current = onQuery;
  }, [onUpdate, onQuery]);
  // - latest data, for a view (re)loaded after it was sent
  const latest = useRef(payload);
  useEffect(() => {
    latest.current = payload;
    send(frame.current?.contentWindow, "data", payload);
  }, [payload]);

  // - messages of the view (only from its iframe)
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win || !isViewMessage(e.data)) return;
      const { type, payload: p } = e.data;
      if (type === "ready") {
        send(win, "theme", { theme: getTheme(), vars: themeVars() });
        send(win, "data", latest.current);
      } else if (type === "open") {
        const id = safeRecordId(p?.id);
        if (id) navigate(`../${model.id}/browse/${id}`);
      } else if (type === "update") {
        const req = Number(p?.req);
        const id = safeRecordId(p?.id);
        const values = p?.values;
        const reply = (r: Record<string, unknown>) =>
          send(win, "reply", { req, ...r });
        if (!Number.isFinite(req)) return;
        if (
          !id ||
          !values ||
          typeof values !== "object" ||
          Array.isArray(values) ||
          !updater.current
        ) {
          reply({ error: "Invalid update." });
          return;
        }
        updater.current(id, values as Record<string, unknown>).then(
          (result) => reply({ result: result ?? null }),
          (err) => reply(errorReply(err)),
        );
      } else if (type === "query") {
        querier.current?.(p?.query);
      } else if (type === "resize") {
        const h = Number(p?.height);
        if (Number.isFinite(h)) {
          setHeight(Math.min(maxHeight, Math.max(minHeight, Math.ceil(h))));
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [navigate, model.id]);

  // - light / dark: the new values of the variables of the theme
  useEffect(() => {
    send(frame.current?.contentWindow, "theme", { theme, vars: themeVars() });
  }, [theme]);

  return (
    <iframe
      ref={frame}
      className="evo-custom-view"
      title={def.label || "Custom view"}
      // - scripts only: no same-origin, forms, popups or top navigation
      sandbox="allow-scripts"
      srcDoc={srcDoc}
      style={{ height }}
      data-testid="custom-view"
    />
  );
};

export default CustomView;
