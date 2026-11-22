// Light / dark theme: sun and moon buttons side by side (the active one is
// highlighted). Used in the user menu.
import { useSyncExternalStore } from "react";
import { i18n_prefs as i18n } from "i18n/i18n";
import { getTheme, setTheme, subscribeTheme, type Theme } from "utils/theme";
import { moon, sun } from "./themeIcons";

const themes: { id: Theme; label: string; icon: typeof sun }[] = [
  { id: "light", label: i18n.light, icon: sun },
  { id: "dark", label: i18n.dark, icon: moon },
];

const ThemeSwitch = () => {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  return (
    <div className="evo-theme-switch" role="group" aria-label={i18n.theme}>
      {themes.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={theme === id}
          aria-label={label}
          title={label}
          onClick={() => setTheme(id)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            {icon}
          </svg>
        </button>
      ))}
    </div>
  );
};

export default ThemeSwitch;
