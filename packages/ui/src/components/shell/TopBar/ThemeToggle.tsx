import { useSyncExternalStore } from "react";
import { moon, sun } from "./themeIcons";
import { getTheme, setTheme, subscribeTheme, type Theme } from "utils/theme";

/** @param alone no user menu beside it (logins are off): at the right edge */
const ThemeToggle = ({ alone = false }: { alone?: boolean }) => {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} mode`;

  const onClick = () => setTheme(next);

  return (
    <button
      type="button"
      className={alone ? "theme-toggle theme-toggle-alone" : "theme-toggle"}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        {theme === "dark" ? sun : moon}
      </svg>
    </button>
  );
};

export default ThemeToggle;
