// Preferences of the user (for now: light or dark theme)
import { useEffect, useSyncExternalStore } from "react";
import { i18n_prefs as i18n } from "i18n/i18n";
import { getTheme, setTheme, subscribeTheme, type Theme } from "utils/theme";

import "./Preferences.scss";

const themes: Theme[] = ["light", "dark"];

const Preferences = () => {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);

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
    </div>
  );
};

export default Preferences;
