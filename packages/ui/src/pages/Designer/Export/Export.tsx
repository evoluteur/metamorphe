// @metamorphe/ui :: pages/Designer/Export/Export.tsx
// Export of the Designer: the models ("/designer/export/models") or the data
// of the objects ("/designer/export/data"). Choose the objects, see a
// preview (the models, or the first records of each object), then download
// the JSON file.
// (c) 2026 Olivier Giulieri

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useCounts, useModelDefs, useRecordsSamples } from "dao/queries";
import { getAllRecords } from "dao/dao";
import { downloadJson } from "utils/downloadJson";
import { i18n_designer, i18n_export as i18n } from "i18n/i18n";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import ModelsPicker from "../shared/ModelsPicker";
import { exportData, exportGroups, exportableModels } from "../exportData";

import "./Export.scss";

const CodeEditor = lazy(() => import("components/ui/CodeEditor/CodeEditor"));

// - records of each object in the preview of the data
const sampleSize = 3;

export interface ExportProps {
  kind: "models" | "data";
}

const day = () => new Date().toISOString().slice(0, 10);

const Export = ({ kind }: ExportProps) => {
  const isData = kind === "data";
  const title = isData ? i18n.dataTitle : i18n.modelsTitle;
  useEffect(() => {
    document.title = title;
  }, [title]);

  const defs = useModelDefs();
  const counts = useCounts();
  const groups = useMemo(() => exportGroups(defs.data || []), [defs.data]);
  const allIds = groups.flatMap((g) => g.items.map((m) => m.id));
  // - objects not exported (default: all are)
  const [excluded, setExcluded] = useState<string[]>([]);
  const selected = allIds.filter((id) => !excluded.includes(id));
  const [busy, setBusy] = useState(false);

  // - number of records of each object (data)
  const nbRecords = (id: string) =>
    counts.data?.find((c) => c.id === id)?.records ?? null;
  const total = selected.reduce((t, id) => t + (nbRecords(id) || 0), 0);

  // - preview: the models as stored, or the first records of each object
  const samples = useRecordsSamples(isData ? selected : [], sampleSize);
  const preview = useMemo(() => {
    if (!selected.length) return "";
    if (!isData) {
      const byId = new Map(
        exportableModels(defs.data || []).map((d) => [d.id, d]),
      );
      return JSON.stringify(
        selected.map((id) => byId.get(id)),
        null,
        2,
      );
    }
    if (!samples.data) return "";
    return JSON.stringify(
      Object.fromEntries(
        selected
          .filter((id) => id in samples.data!)
          .map((id) => [id, samples.data![id]]),
      ),
      null,
      2,
    );
  }, [isData, selected, defs.data, samples.data]);

  const download = async () => {
    if (!isData) {
      const byId = new Map((defs.data || []).map((d) => [d.id, d]));
      downloadJson(
        selected.map((id) => byId.get(id)),
        `metamorphe-models-${day()}.json`,
      );
      toast.success(
        i18n_designer.exported.replace("{0}", String(selected.length)),
      );
      return;
    }
    setBusy(true);
    try {
      const r = await exportData(selected, getAllRecords);
      downloadJson(r.data, `metamorphe-data-${day()}.json`);
      toast.success(
        i18n_designer.exportedData
          .replace("{0}", String(r.nbRecords))
          .replace("{1}", String(Object.keys(r.data).length)),
      );
      if (r.errors.length)
        toast.error(
          i18n_designer.exportDataErrors.replace(
            "{0}",
            r.errors.map((e) => `${e.id} (${e.message})`).join(", "),
          ),
        );
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="evo-designer evo-export" data-testid={"export-" + kind}>
      <Link to="/designer" className="evo-export-back">
        ‹ {i18n_designer.title}
      </Link>
      <h1 className="page-title">{title}</h1>
      <p className="evo-export-intro">
        {isData ? i18n.dataIntro : i18n.modelsIntro}
      </p>

      {defs.isLoading && <Spinner />}
      {defs.error && <Alert type="danger" message={defs.error.message} />}

      {groups.length > 0 && (
        <ModelsPicker
          groups={groups.map((g) => ({
            ...g,
            items: g.items.map((m) => ({
              ...m,
              note:
                isData && nbRecords(m.id) !== null
                  ? nbRecords(m.id)
                  : undefined,
            })),
          }))}
          excluded={excluded}
          onChange={setExcluded}
          labels={i18n}
        />
      )}

      {groups.length > 0 &&
        (selected.length === 0 ? (
          <Alert type="info" message={i18n.noObjects} />
        ) : (
          <>
            <div className="evo-export-bar">
              <span>
                {isData
                  ? i18n.dataSummary
                      .replace("{0}", String(selected.length))
                      .replace("{1}", String(total))
                  : i18n.modelsSummary.replace("{0}", String(selected.length))}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={download}
                data-testid="export-download"
              >
                {busy ? i18n.exporting : i18n.download}
              </button>
            </div>
            <h2 className="evo-export-preview">
              {isData
                ? i18n.dataPreview.replace("{0}", String(sampleSize))
                : i18n.preview}
            </h2>
            {isData && samples.isLoading ? (
              <Spinner />
            ) : (
              <Suspense fallback={<Spinner />}>
                <CodeEditor
                  value={preview}
                  onChange={() => {}}
                  readOnly
                  ariaLabel={i18n.preview}
                  minHeight="300px"
                />
              </Suspense>
            )}
          </>
        ))}
    </div>
  );
};

export default Export;
