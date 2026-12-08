import { Link } from "react-router-dom";
import "@fontsource/space-grotesk/600.css";
import { useSession } from "utils/session";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";
import NavMenu from "./NavMenu";

import "./TopBar.scss";

const TopBar = () => {
  const { authEnabled, user } = useSession();
  return (
    <nav className="evo-topbar">
      <Link to="/" className="evo-logo" aria-label="Home">
        <span className="logo-meta">meta</span>
        <span className="logo-morphe">morphe</span>
      </Link>
      {/* - sitemap: menu of the apps (objects), favorites, selections...
          right after the logo */}
      <div className="evo-nav-menu-pos">
        <NavMenu withPicks={!authEnabled || !!user} />
      </div>
      <UserMenu />
      {/* - logged in: the theme is in the user menu */}
      {!user && <ThemeToggle alone={!authEnabled} />}
    </nav>
  );
};

export default TopBar;
