// Preferences of the user: light or dark theme, number of records per page
// of the lists, how the records of collections open (saved in the browser), color of the avatar (saved w/ the
// user: "auth/me"). The profile is in pages/Profile.
import { useEffect, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getPageSize, pageSizes, setPageSize } from "utils/pageSize";
import {
  collecOpens,
  getCollecOpen,
  setCollecOpen,
  type CollecOpen,
} from "utils/collecOpen";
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
  // - records per page: the lists are fetched again w/ the new size
  const [pageSize, setSize] = useState(getPageSize);
  const queryClient = useQueryClient();
  const changePageSize = (n: number) => {
    setPageSize(n);
    setSize(n);
    queryClient.invalidateQueries({ queryKey: ["evol"] });
  };

  // - records of collections: side panel or their page
  const [collecOpen, setOpen] = useState(getCollecOpen);
  const changeCollecOpen = (v: CollecOpen) => {
    setCollecOpen(v);
    setOpen(v);
  };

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
      <fieldset>
        <legend>{i18n.pageSize}</legend>
        <div className="evo-prefs-inline">
          {pageSizes.map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="page-size"
                checked={pageSize === n}
                onChange={() => changePageSize(n)}
              />
              {n}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{i18n.collecOpen}</legend>
        {collecOpens.map((v) => (
          <label key={v}>
            <input
              type="radio"
              name="collec-open"
              checked={collecOpen === v}
              onChange={() => changeCollecOpen(v)}
            />
            {v === "panel" ? i18n.collecPanel : i18n.collecPage}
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
