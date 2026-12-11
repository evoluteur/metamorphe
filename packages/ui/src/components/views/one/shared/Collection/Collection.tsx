import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { compareMax, compareUrl } from "utils/compare";
import { capitalize, evoPath } from "utils/format";
import { getModel } from "utils/moMa";
import { getCollecOpen } from "utils/collecOpen";
import { fieldIsArray } from "utils/dico";
import Icon from "components/ui/Icon/Icon";
import Panel, { type PanelProps } from "components/ui/Panel/Panel";
import { i18n_actions, i18n_compare } from "i18n/i18n";
import { useRefreshEntity } from "dao/queries";
import Drawer from "components/ui/Drawer/Drawer";
import One from "components/views/one/One";
import TableBody from "components/views/many/shared/TableBody/TableBody";
import { useRowActions } from "components/views/many/shared/RowActions/useRowActions";
import EmptyState from "components/views/many/shared/EmptyState/EmptyState";
import type {
  Collection as CollectionModel,
  Field,
  RecordData,
} from "types/model";

import "./Collection.scss";

// - value used to sort a row (lov: name; empty values last)
const sortValue = (v: unknown): string | number | null => {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "object") {
    const name = (v as { name?: unknown }).name;
    return typeof name === "string" ? name.toLowerCase() : null;
  }
  if (typeof v === "string") return v.toLowerCase();
  if (typeof v === "boolean") return v ? 1 : 0;
  return v as number;
};

export const sortRows = (
  rows: RecordData[],
  fieldId: string,
  direction: "asc" | "desc",
): RecordData[] => {
  const sign = direction === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const va = sortValue(a[fieldId]);
    const vb = sortValue(b[fieldId]);
    if (va === vb) return 0;
    if (va === null) return 1;
    if (vb === null) return -1;
    if (typeof va === "number" && typeof vb === "number") {
      return (va - vb) * sign;
    }
    return (
      String(va).localeCompare(String(vb), undefined, { numeric: true }) * sign
    );
  });
};

export interface CollectionProps {
  collecModel: CollectionModel;
  collecData?: RecordData[] | null;
  /** Entity of the record the collection belongs to */
  parentEntity?: string;
  /** Rows have a menu (edit, duplicate, delete), in the Edit view */
  withActions?: boolean;
  /** Id of the record the collection belongs to (to add records to it) */
  parentId?: string | number;
  /** Title of that record (shown in the field of the new record) */
  parentTitle?: string;
  /** Rows open in a side panel instead of going to their page (if the
   *  user prefers it: Preferences) */
  openInPanel?: boolean;
  /** The collection in its own panel w/ "Add {name}" in its header */
  panel?: Omit<PanelProps, "children" | "actions">;
}

const Collection = ({
  collecModel,
  collecData,
  parentEntity,
  withActions = false,
  parentId,
  parentTitle,
  openInPanel = false,
  panel,
}: CollectionProps) => {
  const childEntity = collecModel.object || collecModel.id;
  const childModel = getModel(childEntity);
  const {
    show: showActions,
    menu,
    dialogs,
    add,
  } = useRowActions(childEntity, parentEntity, withActions && !!parentEntity);

  // - "Add {name}": a new record linked to the parent (the field of the
  //   child pointing to the parent is filled in)
  const linkField = childModel?.fields.find(
    (f) => (f.column || f.id) === collecModel.column,
  );
  const addButton =
    showActions && parentId ? (
      <button
        type="button"
        className="evo-collec-add"
        onClick={() => {
          const parent = { id: parentId, name: parentTitle ?? "" };
          add(
            linkField
              ? {
                  // - a list of records (ex: the actors of a movie): [parent]
                  [linkField.id]: fieldIsArray(linkField) ? [parent] : parent,
                }
              : undefined,
          );
        }}
      >
        <Icon name="add" theme="none" />
        {i18n_actions.addEntity.replace("{0}", childModel?.name || "")}
      </button>
    ) : null;
  // - row opened in a side panel (edit if allowed, else browse)
  const [opened, setOpened] = useState<RecordData | null>(null);
  const refresh = useRefreshEntity();
  const openView = showActions ? "edit" : "browse";
  const drawer =
    openInPanel && childModel && getCollecOpen() === "panel" ? (
      <Drawer
        isOpen={!!opened}
        onClose={() => setOpened(null)}
        title={capitalize(childModel.name || "")}
        link={
          opened
            ? {
                to: `/${evoPath}/${childEntity}/${openView}/${opened.id}`,
                label: i18n_actions.openPage.replace(
                  "{0}",
                  childModel.name || "",
                ),
              }
            : null
        }
      >
        {opened && (
          <One
            key={childEntity + opened.id}
            entity={childEntity}
            id={String(opened.id)}
            view={openView}
            onCancel={() => setOpened(null)}
            onSaved={() => {
              setOpened(null);
              refresh(parentEntity || childEntity);
            }}
          />
        )}
      </Drawer>
    ) : null;

  // - sort (click on column headers), applied on the client
  const [sort, setSort] = useState<{ id: string; dir: "asc" | "desc" } | null>(
    null,
  );
  const rows = useMemo(
    () =>
      Array.isArray(collecData) && sort
        ? sortRows(collecData, sort.id, sort.dir)
        : collecData,
    [collecData, sort],
  );
  const onSort = (id: string) =>
    setSort((s) =>
      s?.id === id
        ? s.dir === "asc"
          ? { id, dir: "desc" }
          : null
        : { id, dir: "asc" },
    );

  // - "Compare": the first rows side by side (records of an object)
  const navigate = useNavigate();
  const nbCompare = Array.isArray(collecData)
    ? Math.min(collecData.length, compareMax)
    : 0;
  const compareButton =
    collecModel.object && childModel && nbCompare > 1 ? (
      <button
        type="button"
        className="evo-collec-add"
        title={i18n_compare.compareRows.replace("{0}", String(nbCompare))}
        onClick={() =>
          navigate(
            compareUrl(
              childEntity,
              (rows as RecordData[]).slice(0, compareMax).map((d) => d.id!),
            ),
          )
        }
      >
        <Icon name="compare" theme="none" />
        {i18n_compare.compare}
      </button>
    ) : null;
  const isEmpty = !(
    Array.isArray(collecData) &&
    collecData &&
    collecData?.length > 0
  );
  // - in its own panel: "Add {name}" in the header of the panel
  const wrap = (content: ReactNode) =>
    panel ? (
      <Panel
        {...panel}
        actions={
          compareButton || addButton ? (
            <>
              {compareButton}
              {addButton}
            </>
          ) : null
        }
      >
        {content}
      </Panel>
    ) : (
      content
    );
  const inside = panel ? null : addButton;
  if (isEmpty) {
    return wrap(
      <div className="evo-collec">
        {childModel ? (
          <EmptyState model={childModel} compact />
        ) : (
          <div className="empty-collec">No data yet.</div>
        )}
        {inside}
        {dialogs}
      </div>,
    );
  }
  const link = `/${evoPath}/${childEntity}/browse/`;
  const fields = collecModel.fields as Field[];

  const tableHeader = (
    <thead>
      <tr>
        {fields.map((f) => (
          <th
            key={f.id}
            onClick={() => onSort(f.id)}
            aria-sort={
              sort?.id === f.id
                ? sort.dir === "asc"
                  ? "ascending"
                  : "descending"
                : undefined
            }
          >
            {f.labelShort || f.label}
            {sort?.id === f.id && (
              <Icon theme="none" name={sort.dir === "desc" ? "down" : "up"} />
            )}
          </th>
        ))}
        {showActions && <th />}
      </tr>
    </thead>
  );

  return wrap(
    <div className="evo-collec">
      <table className="table">
        {tableHeader}
        <TableBody
          fields={fields}
          data={rows as RecordData[]}
          iconPath={collecModel?.icon}
          link={link}
          onOpen={drawer ? setOpened : undefined}
          rowActions={showActions ? menu : undefined}
        />
      </table>
      {inside}
      {dialogs}
      {drawer}
    </div>,
  );
};

export default Collection;
