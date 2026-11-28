// Evolutility-UI-React :: pages/Dashboards/Dashboards.tsx
// Home page of the Dashboards section (everyone): links to its objects
// (dashboards and their graphs).
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { i18n_graph, i18n_nav } from "i18n/i18n";
import { evoPath } from "utils/format";
import { getDashboardsMenu } from "components/shell/SideBar/appMenus";

import "pages/Designer/Designer.scss";

const Dashboards = () => {
  useEffect(() => {
    document.title = i18n_nav.dashboards;
  }, []);

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n_nav.dashboards}</h1>
      <p>{i18n_nav.dashboardsIntro}</p>
      <div className="evo-designer-links">
        <ul>
          <li>
            <Link to="/dashboards/graph">{i18n_graph.title}</Link>
          </li>
          {getDashboardsMenu().map((m) => (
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

export default Dashboards;
