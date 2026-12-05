// Evolutility-UI-React :: /views/many/shared/FiltersBar/AddToSelections.tsx

// Right panel "Add to selection" of the filters bar: saves the current
// filters, search and sort of a list as a selection (model "selection"),
// w/ a name and a description.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { useSaveOne } from "dao/queries";
import { i18n_actions, i18n_filters as i18n } from "i18n/i18n";
import Drawer from "components/ui/Drawer/Drawer";
import { getModel } from "utils/moMa";
import type { ManyQueryOptions } from "types/api";

// - filters of a selection: the query of the list w/o its page
export const selectionFilters = (
  query: ManyQueryOptions,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(query)
      .filter(
        ([k, v]) =>
          !["page", "pageSize"].includes(k) &&
          v !== null &&
          v !== undefined &&
          v !== "",
      )
      .map(([k, v]) => [k, String(v)]),
  );

export interface AddToSelectionsProps {
  entity: string;
  query: ManyQueryOptions;
  /** Name in the input at first (ex: the text of the filter chips) */
  defaultName?: string;
  onClose: () => void;
}

const AddToSelections = ({
  entity,
  query,
  defaultName = "",
  onClose,
}: AddToSelectionsProps) => {
  const [name, setName] = useState(defaultName);
  const [description, setDescription] = useState("");
  const save = useSaveOne("selection");

  const onSave = (evt?: FormEvent) => {
    evt?.preventDefault();
    if (!name.trim()) return;
    save.mutate(
      {
        id: null,
        data: {
          name: name.trim(),
          entity,
          description: description.trim() || null,
          filters: selectionFilters(query),
        },
      },
      {
        onSuccess: () => {
          toast.success(i18n.selectionAdded.replace("{0}", name.trim()));
          onClose();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const filters = selectionFilters(query);
  const model = getModel(entity);

  return (
    <Drawer isOpen onClose={onClose} title={i18n.addToSelections} width={420}>
      <form className="evo-add-selection" onSubmit={onSave}>
        <div className="evo-add-selection-field">
          <label htmlFor="evo-selection-name">{i18n.selectionName}</label>
          <input
            id="evo-selection-name"
            type="text"
            className="form-control"
            value={name}
            maxLength={200}
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="evo-add-selection-field">
          <label htmlFor="evo-selection-desc">{i18n.selectionDesc}</label>
          <textarea
            id="evo-selection-desc"
            className="form-control"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="evo-add-selection-field">
          <span className="evo-add-selection-label">
            {i18n.selectionOf.replace("{0}", model?.title || entity)}
          </span>
          <ul className="evo-add-selection-filters">
            {Object.entries(filters).map(([k, v]) => (
              <li key={k}>
                <b>{model?.fieldsH?.[k]?.label || k}</b> {v}
              </li>
            ))}
          </ul>
        </div>
        <div className="evo-add-selection-buttons">
          <button type="button" className="btn btn-default" onClick={onClose}>
            {i18n_actions.cancel}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!name.trim() || save.isPending}
          >
            {i18n_actions.save}
          </button>
        </div>
      </form>
    </Drawer>
  );
};

export default AddToSelections;
