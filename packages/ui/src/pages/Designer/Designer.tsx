// Metamorphe :: pages/Designer/Designer.tsx
// Home page of the Designer.
// (c) 2026 Olivier Giulieri

import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  i18n_designer as i18n,
  i18n_import,
  i18n_mapTable,
  i18n_network,
  i18n_openapi,
  i18n_specs,
} from "i18n/i18n";

import "./Designer.scss";

const Designer = () => {
  useEffect(() => {
    document.title = i18n.title;
  }, []);

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n.title}</h1>
      <div className="evo-designer-links">
        <ul>
          <li>
            <Link to="/apps/evol_model/list">{i18n.models}</Link>
          </li>
          <li>
            <Link to="/designer/network">{i18n_network.page}</Link>
          </li>
          <li>
            <Link to="/designer/specs">{i18n_specs.title}</Link>
          </li>
          <li>
            <Link to="/designer/openapi">{i18n_openapi.title}</Link>
          </li>
        </ul>
        <ul>
          <li>
            <Link to="/import" title={i18n_import.title}>
              {i18n.importCsv}
            </Link>
          </li>
          <li>
            <Link to="/import/sheet" title={i18n_import.sheetTitle}>
              {i18n.importSheet}
            </Link>
          </li>
          <li>
            <Link to="/designer/map-table">{i18n_mapTable.title}</Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Designer;
