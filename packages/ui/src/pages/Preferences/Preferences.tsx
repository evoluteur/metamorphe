// Preferences of the user: light or dark theme, color of the avatar (saved
// w/ the user: "auth/me"). The profile is in pages/Profile.
import { useEffect, useSyncExternalStore } from "react";
import { i18n_prefs as i18n } from "i18n/i18n";
import { getTheme, setTheme, subscribeTheme, type Theme } from "utils/theme";
import { avatarColors, avatarColorOf } from "utils/avatarColor";
import { useUpdateMe } from "dao/queries";
import { toast } from "react-toastify";
import { useSession } from "utils/session";

import "./Preferences.scss";

const themes: Theme[] = ["light", "dark"];

const Preferences = () => {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const { user } = useSession();
  const updateMe = useUpdateMe();
  const avatarColor = avatarColorOf(user);
  const setAvatarColor = (color: string) =>
    updateMe.mutate(
      { avatarColor: color },
      { onError: (err) => toast.error(err.message) },
    );
  const letter = (user?.name || user?.email || "?").charAt(0).toUpperCase();

  useEffect(() => {
    document.title = "Metamorphe - " + i18n.title;
  }, []);

  return (
    <div className="evo-prefs" data-testid="preferences">
      <div className="evo-page-header">
        <h1 className="page-title">{i18n.title}</h1>
      </div>
      <fieldset>
        <legend>{i18n.theme}</legend>
        {themes.map((t) => (
          <label key={t}>
            <input
              type="radio"
              name="theme"
              checked={theme === t}
              onChange={() => setTheme(t)}
            />
            {i18n[t]}
          </label>
        ))}
      </fieldset>
      {user && (
        <fieldset>
          <legend>{i18n.avatarColor}</legend>
          <div className="evo-prefs-colors">
            {avatarColors.map((c) => (
              <label
                key={c.id}
                className="evo-prefs-color"
                style={{ backgroundColor: c.color }}
                title={c.id}
              >
                <input
                  type="radio"
                  name="avatar-color"
                  aria-label={c.id}
                  checked={avatarColor === c.color}
                  onChange={() => setAvatarColor(c.color)}
                />
                {letter}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
};

export default Preferences;
