// Evolutility-UI-React :: pages/Admin/Admin.tsx
// Home page of the Admin section (admins): links to its pages.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { i18n_nav, i18n_users } from "i18n/i18n";
import { evoPath } from "utils/format";
import { getAdminMenu } from "components/shell/SideBar/appMenus";

import "pages/Designer/Designer.scss";

const Admin = () => {
  useEffect(() => {
    document.title = i18n_nav.admin;
  }, []);

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n_nav.admin}</h1>
      <p>{i18n_nav.adminIntro}</p>
      <div className="evo-designer-links">
        <ul>
          <li>
            <Link to="/users">{i18n_users.title}</Link>
          </li>
          {getAdminMenu().map((m) => (
            <li key={m.id}>
              <Link to={`/${evoPath}/${m.id}/${m.defaultViewMany}`}>
                {m.text}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Admin;
