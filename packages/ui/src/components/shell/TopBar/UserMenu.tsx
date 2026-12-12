// Evolutility-UI-React :: shell/TopBar/UserMenu.tsx
// User logged in: avatar (first letter of the name) w/ a menu (light / dark
// theme, profile, preferences, log out). "Log in" link for anonymous visitors.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLogout } from "dao/queries";
import { useSession } from "utils/session";
import { i18n_login as i18n } from "i18n/i18n";
import ThemeSwitch from "./ThemeSwitch";
import { avatarColorOf } from "utils/avatarColor";

const UserMenu = () => {
  const { authEnabled, user } = useSession();
  const logout = useLogout();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // - close on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!authEnabled) {
    return null;
  }
  if (!user) {
    return (
      <Link className="evo-user" to="/login">
        {i18n.login}
      </Link>
    );
  }
  const name = user.name || user.email;
  const onLogout = () => {
    setOpen(false);
    logout.mutate(undefined, { onSuccess: () => navigate("/") });
  };

  return (
    <div className="evo-user" data-testid="user-menu" ref={ref}>
      <button
        type="button"
        className="evo-avatar"
        style={{ "--evo-avatar": avatarColorOf(user) } as React.CSSProperties}
        aria-label={i18n.userMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${user.email} (${user.role})`}
        onClick={() => setOpen(!open)}
      >
        {name.charAt(0).toUpperCase()}
      </button>
      {open && (
        <div className="evo-user-menu" role="menu">
          <div className="evo-user-menu-who">
            <b>{name}</b>
            <span>
              {user.email} ({user.role})
            </span>
          </div>
          <ThemeSwitch />
          <Link to="/profile" role="menuitem" onClick={() => setOpen(false)}>
            {i18n.profile}
          </Link>
          <div role="separator" className="evo-user-menu-sep" />
          <Link
            to="/preferences"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            {i18n.preferences}
          </Link>
          <div role="separator" className="evo-user-menu-sep" />
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            disabled={logout.isPending}
          >
            {i18n.logout}
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
