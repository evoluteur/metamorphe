import { Link } from "react-router-dom";
import "@fontsource/space-grotesk/600.css";
import { useSession } from "utils/session";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";
import NavMenu from "./NavMenu";

import "./TopBar.scss";
import LogoMark from "components/ui/Logo/LogoMark";
import Wordmark from "components/ui/Logo/Wordmark";

const TopBar = () => {
  const { authEnabled, user } = useSession();
  return (
    <nav className="evo-topbar">
      <Link to="/" className="evo-logo" aria-label="Home">
        <LogoMark className="logo-mark" size={24} />
        <Wordmark className="logo-wordmark" height={22} />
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
