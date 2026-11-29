// Metamorphe :: pages/Designer/Designer.tsx
// Home page of the Designer.
// (c) 2026 Olivier Giulieri

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getModelDef, getModelDefs, saveModelDef } from "dao/dao";
import { restToModel } from "dao/mapping";
import { setModels } from "utils/moMa";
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
        <ul>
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
            <button
              type="button"
              className="btn-link evo-designer-export"
              onClick={() => fileRef.current?.click()}
              disabled={importing}
            >
              {importing ? i18n.importing : i18n.importModels}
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
