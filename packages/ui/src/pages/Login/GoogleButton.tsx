// Evolutility-UI-React :: pages/Login/GoogleButton.tsx
// "Sign in with Google" button (Google Identity Services). Google gives the
// browser an ID token, sent to the server (auth/google) which checks it.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useRef } from "react";

const scriptUrl = "https://accounts.google.com/gsi/client";

interface GoogleId {
  initialize: (o: {
    client_id: string;
    callback: (r: { credential?: string }) => void;
  }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
}
const googleId = () =>
  (window as unknown as { google?: { accounts?: { id?: GoogleId } } }).google
    ?.accounts?.id;

// - loads the script of Google once
let loading: Promise<void> | null = null;
const loadScript = () =>
  (loading ??= new Promise<void>((resolve, reject) => {
    if (googleId()) return resolve();
    const s = document.createElement("script");
    s.src = scriptUrl;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("Google sign-in script not loaded"));
    };
    document.head.appendChild(s);
  }));

export interface GoogleButtonProps {
  clientId: string;
  /** Called w/ the ID token from Google */
  onCredential: (credential: string) => void;
  onError?: () => void;
}

const GoogleButton = ({
  clientId,
  onCredential,
  onError,
}: GoogleButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  // - latest callbacks (Google keeps the first one it was given)
  const cb = useRef({ onCredential, onError });
  useEffect(() => {
    cb.current = { onCredential, onError };
  });

  useEffect(() => {
    let cancelled = false;
    loadScript()
      .then(() => {
        const gid = googleId();
        if (cancelled || !gid || !ref.current) return;
        gid.initialize({
          client_id: clientId,
          callback: (r) =>
            r.credential
              ? cb.current.onCredential(r.credential)
              : cb.current.onError?.(),
        });
        const dark =
          document.documentElement.getAttribute("data-theme") === "dark";
        gid.renderButton(ref.current, {
          type: "standard",
          theme: dark ? "filled_black" : "outline",
          size: "large",
          text: "signin_with",
          width: ref.current.offsetWidth || 300,
        });
      })
      .catch(() => !cancelled && cb.current.onError?.());
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return <div ref={ref} className="evo-login-google" />;
};

export default GoogleButton;
