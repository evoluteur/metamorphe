// Evolutility-UI-React :: pages/Designer/Designer.tsx
// Home page of the Designer (work in progress).
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { i18n_designer as i18n, i18n_import } from "i18n/i18n";
import { evoPath } from "utils/format";
import Alert from "components/ui/Alert/Alert";

import "./Designer.scss";

const Designer = () => {
  useEffect(() => {
    document.title = i18n.title;
  }, []);

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n.title}</h1>
      <Alert type="info" message={i18n.wip} />
      <p>{i18n.wipObjects}</p>
      <ul>
        <li>
          <Link to={`/${evoPath}/object/list`}>{i18n.objects}</Link>
        </li>
        <li>
          <Link to={`/${evoPath}/field/list`}>{i18n.fields}</Link>
        </li>
        <li>
          <Link to="/import" title={i18n_import.title}>
            {i18n.importCsv}
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Designer;
