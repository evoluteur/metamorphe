// @metamorphe/ui :: pages/Dashboards/Dashboards.tsx
// Home page of the Dashboards section (everyone): the dashboards, in their
// List or Cards view (each one opens on its page, see "recordUrl" of the
// model "dashboard"). W/o the model "dashboard": links to the section's
// objects.
// https://github.com/evoluteur/metamorphe
// (c) 2026 Olivier Giulieri

import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { i18n_graph, i18n_nav } from "i18n/i18n";
import { evoPath } from "utils/format";
import { getDashboardsMenu } from "components/shell/SideBar/appMenus";
import { getModel } from "utils/moMa";

import "pages/Designer/Designer.scss";

const Dashboards = () => {
  const dashboardModel = getModel("dashboard");
  useEffect(() => {
    document.title = i18n_nav.dashboards;
  }, []);

  if (dashboardModel) {
    const view = dashboardModel.defaultViewMany || "list";
    return <Navigate to={`/${evoPath}/dashboard/${view}`} replace />;
  }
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
