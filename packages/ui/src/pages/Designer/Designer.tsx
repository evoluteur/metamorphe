// Metamorphe :: pages/Designer/Designer.tsx
// Home page of the Designer.
// (c) 2026 Olivier Giulieri

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getModelDefs } from "dao/dao";
import {
  i18n_designer as i18n,
  i18n_import,
  i18n_mapTable,
  i18n_setup,
  i18n_network,
  i18n_openapi,
  i18n_specs,
} from "i18n/i18n";

import "./Designer.scss";

// - download a JSON file (in the browser)
const downloadJson = (data: unknown, fileName: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

const Designer = () => {
  useEffect(() => {
    document.title = i18n.title;
  }, []);
  const [exporting, setExporting] = useState(false);

  // - all the models, as stored on the server (JSON file)
  const exportModels = async () => {
    setExporting(true);
    try {
      const defs = await getModelDefs();
      const day = new Date().toISOString().slice(0, 10);
      downloadJson(defs, `metamorphe-models-${day}.json`);
      toast.success(i18n.exported.replace("{0}", String(defs.length)));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n.title}</h1>
      <div className="evo-designer-links">
        <ul>
          <li>
            <Link to="/apps/evol_model/list">{i18n.models}</Link>
          </li>
          <li>
            <button
              type="button"
              className="btn-link evo-designer-export"
              onClick={exportModels}
              disabled={exporting}
            >
              {i18n.exportModels}
            </button>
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
            <Link to="/setup">{i18n_setup.title}</Link>
          </li>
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
