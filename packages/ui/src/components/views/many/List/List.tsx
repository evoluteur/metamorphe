/* eslint-disable react-hooks/exhaustive-deps */
// Evolutility-UI-React :: /views/many/List.tsx

// List view to display a collection as a list (table w/ sorting and paging).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "components/ui/Icon/Icon";
import Alert from "components/ui/Alert/Alert";
import config from "config";
import { i18n_favorites, i18n_msg, i18n_visibility } from "i18n/i18n";
import TableBody, { type ExtraColumn } from "../shared/TableBody/TableBody";
import { useRowActions } from "../shared/RowActions/useRowActions";
import Visibility from "components/views/one/shared/Visibility/Visibility";
import RowFavorite from "../shared/RowFavorite/RowFavorite";
import SelectionBar from "../shared/SelectionBar/SelectionBar";
import { compareMax, compareUrl } from "utils/compare";
import { useSession } from "utils/session";
import { pickUrl } from "components/shell/SideBar/navPicks";
import type {
  Field,
  Model,
  RecordData,
  Visibility as VisibilityValue,
} from "types/model";

import "./List.scss";

interface ExtraHeader {
  id: string;
  label: string;
  className?: string;
}

const tableHeader = (
  fields: Field[],
  onClickSort: (evt: MouseEvent<HTMLElement>) => void,
  sortFieldId: string | undefined,
  sortDirection: string | undefined,
  extraHeaders: ExtraHeader[] = [],
  withActions = false,
  withFavorites = false,
  selectAll: ReactNode = null,
) => (
  <thead>
    <tr>
      {selectAll && <th className="td-select">{selectAll}</th>}
      {withFavorites && (
        <th
          id="_favorite"
          className="td-favorite"
          onClick={onClickSort}
          title={i18n_favorites.sort}
          aria-label={i18n_favorites.sort}
          aria-sort={
            sortFieldId === "_favorite"
              ? sortDirection === "desc"
                ? "descending"
                : "ascending"
              : undefined
          }
        >
          <svg className="th-star" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
          {sortFieldId === "_favorite" && (
            <Icon
              theme="none"
              name={sortDirection === "desc" ? "down" : "up"}
            />
          )}
        </th>
      )}
      {fields.map((f) => (
        <th id={f.id} key={f.id} onClick={onClickSort}>
          {f.labelShort || f.label}
          {f.id === sortFieldId && (
            <Icon
              theme="none"
              name={sortDirection === "desc" ? "down" : "up"}
            />
          )}
        </th>
      ))}
      {extraHeaders.map((h) => (
        <th key={h.id} className={h.className}>
          {h.label}
        </th>
      ))}
      {withActions && <th />}
    </tr>
  </thead>
);

export interface ListProps {
  entity: string;
  model: Model | null;
  data?: RecordData[] | null;
  sortField?: string;
  sortDirection?: string;
  onClickSort: (evt: MouseEvent<HTMLElement>) => void;
}

const List = ({
  entity,
  model,
  data,
  sortField,
  sortDirection,
  onClickSort,
}: ListProps) => {
  let body;
  const fields = useMemo(
    () => model?.fields.filter((f) => f.inMany) || [],
    [entity],
  );
  const listData = Array.isArray(data) ? data : undefined;
  // - menu of rows: edit (side panel), handpick, delete
  const rowMenu = useRowActions(entity);
  // - rows checked (ids): actions on all of them in a bar at the bottom
  //   (only the rows of the current page count)
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const picked = rowMenu.show
    ? (listData || []).filter((d) => checked.has(String(d.id)))
    : [];
  const toggle = (id: string) =>
    setChecked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allPicked = !!listData?.length && picked.length === listData.length;
  const toggleAll = () =>
    setChecked(
      allPicked
        ? new Set()
        : new Set((listData || []).map((d) => String(d.id))),
    );
  const clear = () => setChecked(new Set());
  const navigate = useNavigate();
  // - extra columns: visibility of records, count of records in the first collection
  const collec = model?.collections?.[0];
  const { headers, columns } = useMemo(() => {
    const headers: ExtraHeader[] = [];
    const columns: ExtraColumn[] = [];
    if (config.withVisibility && listData?.some((d) => d.visibility)) {
      headers.push({ id: "visibility", label: i18n_visibility.label });
      columns.push({
        id: "visibility",
        render: (d) => <Visibility value={d.visibility as VisibilityValue} />,
      });
    }
    if (collec && listData?.some((d) => d._collec_count !== undefined)) {
      headers.push({
        id: "collec",
        label: collec.title,
        className: "align-right",
      });
      columns.push({
        id: "collec",
        className: "align-right",
        render: (d) => d._collec_count,
      });
    }
    return { headers, columns };
  }, [listData, collec]);
  // - favorites: the list tells which records are (logged-in users)
  const session = useSession();
  const withFavorites =
    (!session.authEnabled || !!session.user) &&
    !!listData?.some((d) => d._favorite !== undefined);
  if (!fields.length) {
    body = (
      <Alert
        title="Error"
        message="No fields are flagged as inMany to show in list."
      />
    );
  } else if (listData?.length) {
    const link = `../${entity}/${model?.defaultViewOne || "browse"}/`;
    body = (
      <table className="table table-hover sortable">
        {tableHeader(
          fields,
          onClickSort,
          sortField,
          sortDirection,
          headers,
          rowMenu.show,
          withFavorites,
          rowMenu.show ? (
            <input
              type="checkbox"
              aria-label={i18n_msg.selectAll}
              title={i18n_msg.selectAll}
              checked={allPicked}
              ref={(el) => {
                if (el) el.indeterminate = !!picked.length && !allPicked;
              }}
              onChange={toggleAll}
            />
          ) : null,
        )}
        <TableBody
          fields={fields}
          data={listData}
          iconPath={model?.icon}
          link={link}
          recordUrl={(d) => pickUrl(entity, d)}
          extraColumns={columns}
          rowActions={rowMenu.show ? rowMenu.menu : undefined}
          rowSelect={
            rowMenu.show
              ? (d) => (
                  <input
                    type="checkbox"
                    aria-label={i18n_msg.selectRow}
                    checked={checked.has(String(d.id))}
                    onChange={() => toggle(String(d.id))}
                  />
                )
              : undefined
          }
          rowClassName={(d) =>
            checked.has(String(d.id)) ? "row-checked" : undefined
          }
          rowLead={
            withFavorites
              ? (d) => (
                  <RowFavorite
                    entity={entity}
                    id={d.id!}
                    value={!!d._favorite}
                  />
                )
              : undefined
          }
        />
      </table>
    );
  }
  return (
    <div data-entity={entity} className="evol-many-list">
      {body}
      {picked.length > 0 && (
        <SelectionBar
          count={picked.length}
          handpick={rowMenu.handpickItem(picked)}
          addTo={rowMenu.addToItems(picked)}
          onDelete={() => rowMenu.deleteMany(picked, clear)}
          onClear={clear}
          onCompare={() =>
            navigate(
              compareUrl(
                entity,
                picked.map((d) => d.id!),
              ),
            )
          }
          compareMax={compareMax}
        />
      )}
      {rowMenu.dialogs}
    </div>
  );
};

export default List;
