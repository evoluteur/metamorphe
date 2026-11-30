import { Link, useLocation } from "react-router-dom";
import Icon from "components/ui/Icon/Icon";
import "@fontsource/space-grotesk/600.css";
import { views, modelViewsMany } from "utils/dicoViews";
import { getModel } from "utils/moMa";
import { evoPath } from "utils/format";
import config from "config";
import { useSession } from "utils/session";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";
import NavMenu from "./NavMenu";

import "./TopBar.scss";

const ovw = views.overview;
const withOverview = config.entityRoot === "overview";
const TopBar = () => {
  const loc = useLocation();
  const { authEnabled, user } = useSession();
  const path = loc.pathname.split("/");
  const [entity] = path.splice(2); // no access to useParams here
  const model = path[1] === evoPath ? getModel(entity) : null;
  const entityLink = `/${evoPath}/${entity}/`;
  return (
    <nav className="evo-topbar">
      <Link to="/" className="evo-logo" aria-label="Home">
        <span className="logo-meta">meta</span>
        <span className="logo-morphe">morphe</span>
      </Link>
      {model && (
        <div className="topbar-icons">
          <div className="icons-always">
            {withOverview && (
              <Link to={entityLink + ovw.id} aria-label={ovw.label}>
                <Icon name={ovw.icon} tooltip={ovw.label} theme="dark" />
              </Link>
            )}
            {/* - views of the object (w/o Stats: in the views toggle) */}
            {modelViewsMany(model, true)
              .filter((v) => v.id !== "stats")
              .map((v) => (
                <Link to={entityLink + v.id} key={v.id} aria-label={v.label}>
                  <Icon name={v.icon} tooltip={v.label} theme="dark" />
                </Link>
              ))}
          </div>
        </div>
      )}
      {/* - sitemap: menu of the apps (objects), favorites, selections... left
          of the user menu (or of the log in link and theme toggle) */}
      <div
        className={
          "evo-nav-menu-pos " +
          (user ? "with-user" : authEnabled ? "with-login" : "with-theme")
        }
      >
        <NavMenu withPicks={!authEnabled || !!user} />
      </div>
      <UserMenu />
      {/* - logged in: the theme is in the user menu */}
      {!user && <ThemeToggle alone={!authEnabled} />}
    </nav>
  );
};

export default TopBar;
