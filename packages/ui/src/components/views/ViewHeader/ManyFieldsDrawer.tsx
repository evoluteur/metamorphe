// Side panel "Designer > List and Cards fields" (menu of the List and Cards
// views): a table of the fields of the model, w/ their label and whether
// they are shown in the List and Cards views (inMany). Saved in the model.
// (c) 2026 Olivier Giulieri

import { useState } from "react";
import { toast } from "react-toastify";
import Drawer from "components/ui/Drawer/Drawer";
import { useSaveManyFields } from "dao/queries";
import { i18n_manyFields as i18n, i18n_actions } from "i18n/i18n";
import { manyFieldRows, type ManyFieldRow } from "utils/manyFields";
import type { Model } from "types/model";

import "./ManyFieldsDrawer.scss";

export interface ManyFieldsDrawerProps {
  model: Model;
  onClose: () => void;
}

const ManyFieldsDrawer = ({ model, onClose }: ManyFieldsDrawerProps) => {
  const [rows, setRows] = useState<ManyFieldRow[]>(() => manyFieldRows(model));
  const save = useSaveManyFields();
  const setRow = (id: string, change: Partial<ManyFieldRow>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...change } : r)));
  const noneShown = !rows.some((r) => r.inMany);

  const onSave = () =>
    save.mutate(
      { entity: model.id, rows },
      {
        onSuccess: () => {
          toast.success(i18n.saved);
          onClose();
        },
        onError: (err) => toast.error(err.message),
      },
    );

  return (
    <Drawer isOpen onClose={onClose} title={i18n.title} fit>
      <div className="evo-many-fields" data-testid="many-fields">
        <table className="table">
          <thead>
            <tr>
              <th>{i18n.id}</th>
              <th>{i18n.label}</th>
              <th className="td-check">{i18n.inMany}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="evo-many-fields-id">{r.id}</td>
                <td>
                  <input
                    type="text"
                    className="form-control"
                    value={r.label}
                    aria-label={`${i18n.label} (${r.id})`}
                    disabled={save.isPending}
                    onChange={(e) => setRow(r.id, { label: e.target.value })}
                  />
                </td>
                <td className="td-check">
                  <input
                    type="checkbox"
                    checked={r.inMany}
                    aria-label={`${i18n.inMany} (${r.id})`}
                    disabled={save.isPending}
                    onChange={(e) => setRow(r.id, { inMany: e.target.checked })}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="evo-many-fields-footer">
          {noneShown && (
            <span className="evo-many-fields-warn">{i18n.noneShown}</span>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={noneShown || save.isPending}
            onClick={onSave}
          >
            {i18n.save}
          </button>
          <button type="button" className="btn btn-default" onClick={onClose}>
            {i18n_actions.cancel}
          </button>
        </div>
      </div>
    </Drawer>
  );
};

export default ManyFieldsDrawer;
