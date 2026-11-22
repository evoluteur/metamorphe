/* eslint-disable react-hooks/exhaustive-deps */
// Evolutility-UI-React :: /views/many/List.tsx

// List view to display a collection as a list (table w/ sorting and paging).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useMemo, type MouseEvent } from "react";
import Icon from "components/ui/Icon/Icon";
import Alert from "components/ui/Alert/Alert";
import config from "config";
import { i18n_comments, i18n_visibility } from "i18n/i18n";
import TableBody, { type ExtraColumn } from "../shared/TableBody/TableBody";
import { useRowActions } from "../shared/RowActions/useRowActions";
import Visibility from "components/views/one/shared/Visibility/Visibility";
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
) => (
  <thead>
    <tr>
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
  // - menu of rows: edit (side panel), duplicate, delete
  const rowMenu = useRowActions(entity);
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
    if (config.withComments && listData?.some((d) => !!d._comment_count)) {
      headers.push({
        id: "comments",
        label: "",
        className: "evo-col-comments",
      });
      columns.push({
        id: "comments",
        className: "evo-col-comments",
        render: (d) => {
          const n = Number(d._comment_count) || 0;
          return n > 0 ? (
            <span
              className="evo-row-comments"
              title={`${n} ${n === 1 ? i18n_comments.comment : i18n_comments.comments}`}
            >
              <Icon
                name={n === 1 ? "comment" : "comments"}
                size="small"
                theme="none"
              />
              {n}
            </span>
          ) : null;
        },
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
        )}
        <TableBody
          fields={fields}
          data={listData}
          iconPath={model?.icon}
          link={link}
          extraColumns={columns}
          rowActions={rowMenu.show ? rowMenu.menu : undefined}
        />
      </table>
    );
  }
  return (
    <div data-entity={entity} className="evol-many-list">
      {body}
      {rowMenu.dialogs}
    </div>
  );
};

export default List;
