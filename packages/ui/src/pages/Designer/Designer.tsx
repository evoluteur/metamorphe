// Metamorphe :: pages/Designer/Designer.tsx
// Home page of the Designer.
// (c) 2026 Olivier Giulieri

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getModelDef, getModelDefs, saveModelDef } from "dao/dao";
import { restToModel } from "dao/mapping";
import { getModel, setModels } from "utils/moMa";
import {
  importOrder,
  parseModels,
  sameModel,
  withoutMeta,
  type ImportResult,
} from "./importModels";
import {
  i18n_designer as i18n,
  i18n_import,
  i18n_mapTable,
  i18n_setup,
} from "i18n/i18n";

import { pixPath } from "utils/format";

import "./Designer.scss";

const Designer = () => {
  useEffect(() => {
    document.title = i18n.title;
  }, []);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<ImportResult[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  // - models from a JSON file: created or updated (Designer models skipped)
  const importModels = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImporting(true);
    setImported(null);
    const results: ImportResult[] = [];
    try {
      const models = parseModels(await file.text());
      const current = new Map(
        ((await getModelDefs()) || []).map((m) => [String(m.id), m]),
      );
      for (const m of importOrder(models)) {
        const id = String(m.id || "");
        if (!id) {
          results.push({ id: "?", status: "error", message: i18n.noId });
          continue;
        }
        if (m.dataSource || current.get(id)?.dataSource) {
          results.push({ id, status: "skipped" });
          continue;
        }
        try {
          const cur = current.get(id);
          if (!cur) {
            await saveModelDef(withoutMeta(m), { isNew: true });
            results.push({ id, status: "created" });
          } else if (sameModel(cur, m)) {
            results.push({ id, status: "unchanged" });
          } else {
            const def = await getModelDef(id);
            await saveModelDef({ ...withoutMeta(m), _version: def._version });
            results.push({ id, status: "updated" });
          }
        } catch (err) {
          results.push({
            id,
            status: "error",
            message: (err as Error).message,
          });
        }
      }
      // - the views use the new models right away
      setModels(((await getModelDefs()) || []).map(restToModel));
      queryClient.invalidateQueries({ queryKey: ["evol"] });
      queryClient.invalidateQueries({ queryKey: ["evol-meta"] });
      const nbErrors = results.filter((r) => r.status === "error").length;
      if (nbErrors)
        toast.error(i18n.importErrors.replace("{0}", String(nbErrors)));
      else toast.success(i18n.importDone);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setImported(results);
      setImporting(false);
    }
  };

  return (
    <div className="evo-designer evo-designer-home">
      <h1 className="page-title">{i18n.title}</h1>
      <div className="evo-designer-links evo-icon-links">
        <ul>
          <li>
            <Link to="/setup">
              <img className="e-icon" src={pixPath + "template.svg"} alt="" />
              <span>{i18n_setup.title}</span>
            </Link>
          </li>
          <li className="mm-v-separator" />
          <li>
            <Link to="/import" title={i18n_import.title}>
              <img className="e-icon" src={pixPath + "import.svg"} alt="" />
              <span>{i18n.importCsv}</span>
            </Link>
          </li>
          <li>
            <Link to="/import/sheet" title={i18n_import.sheetTitle}>
              <img className="e-icon" src={pixPath + "sheet.svg"} alt="" />
              <span>{i18n.importSheet}</span>
            </Link>
          </li>
          <li className="mm-v-separator" />
          <li>
            <Link to="/designer/map-table">
              <img className="e-icon" src={pixPath + "db-table.svg"} alt="" />
              <span>{i18n_mapTable.title}</span>
            </Link>
          </li>
          {/* - custom views of the objects (model "view") */}
          {getModel("view") && (
            <>
              <li className="mm-v-separator" />
              <li>
                <Link to="/apps/view/list">
                  <img
                    className="e-icon"
                    src={pixPath + "doc/object.svg"}
                    alt=""
                  />
                  <span>{i18n.customViews}</span>
                </Link>
              </li>
            </>
          )}
        </ul>
        <ul>
          <li>
            <Link to="/designer/export/models">
              <img className="e-icon" src={pixPath + "export.svg"} alt="" />
              <span>{i18n.exportModels}</span>
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="btn-link evo-designer-export"
              onClick={() => fileRef.current?.click()}
              disabled={importing}
            >
              <img className="e-icon" src={pixPath + "import.svg"} alt="" />
              <span>{importing ? i18n.importing : i18n.importModels}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="evo-designer-file"
              // - the link "Import models" opens it (global styles show it)
              style={{ display: "none" }}
              tabIndex={-1}
              onChange={importModels}
              data-testid="import-models"
            />
          </li>

          <li>
            <Link to="/apps/evol_model/list">
              <img className="e-icon" src={pixPath + "doc/model.svg"} alt="" />
              <span>{i18n.models}</span>
            </Link>
          </li>
          <li className="mm-v-separator" />
          <li>
            <Link to="/designer/export/data">
              <img className="e-icon" src={pixPath + "export.svg"} alt="" />
              <span>{i18n.exportData}</span>
            </Link>
          </li>
        </ul>
      </div>
      {imported && imported.length > 0 && (
        <ul className="evo-designer-imported" data-testid="imported">
          {imported.map((r, idx) => (
            <li key={r.id + idx} className={"evo-imported-" + r.status}>
              <b>{r.id}</b> {i18n["import_" + r.status]}
              {r.message && <>: {r.message}</>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Designer;
