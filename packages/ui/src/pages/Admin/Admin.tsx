// Evolutility-UI-React :: pages/Admin/Admin.tsx
// Home page of the Admin section (admins): links to its pages, w/ the same
// icons as in the left nav bar.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  i18n_nav,
  i18n_network,
  i18n_openapi,
  i18n_specs,
  i18n_users,
} from "i18n/i18n";
import { evoPath, pixPath } from "utils/format";
import { getAdminMenu } from "components/shell/SideBar/appMenus";

import "pages/Designer/Designer.scss";

const Admin = () => {
  useEffect(() => {
    document.title = i18n_nav.admin;
  }, []);

  // - same links (and order) as the left nav bar
  const links = [
    { id: "users", text: i18n_users.title, to: "/users", icon: "user.svg" },
    ...getAdminMenu().map((m) => ({
      id: m.id,
      text: m.text,
      to: `/${evoPath}/${m.id}/${m.defaultViewMany}`,
      icon: m.icon,
    })),
    {
      id: "network",
      text: i18n_network.page,
      to: "/admin/network",
      icon: "network.svg",
    },
    {
      id: "specs",
      text: i18n_specs.title,
      to: "/admin/specs",
      icon: "specs.svg",
    },
    {
      id: "openapi",
      text: i18n_openapi.title,
      to: "/admin/openapi",
      icon: "openapi.svg",
    },
  ];

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n_nav.admin}</h1>
      <p>{i18n_nav.adminIntro}</p>
      <ul className="evo-icon-links">
        {links.map((l) => (
          <li key={l.id}>
            <Link to={l.to}>
              <img className="e-icon" src={pixPath + l.icon} alt="" />
              <span>{l.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Admin;
