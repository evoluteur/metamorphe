import type { MouseEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { fieldIsNumber, fieldTypes as ft } from "utils/dico";
import config from "config";
import { i18n_comments } from "i18n/i18n";
import Icon from "components/ui/Icon/Icon";
import { cardMaxLength, pixPath } from "utils/format";
import FieldValue from "components/Field/browse/FieldValue";
import type { Field, RecordData } from "types/model";

import "./TableBody.scss";

export interface ExtraColumn {
  id: string;
  /** Cell content of a row */
  render: (d: RecordData) => ReactNode;
  className?: string;
}

export interface TableBodyProps {
  /** Array of field definitions */
  fields: Field[];
  /** Table data */
  data: RecordData[];
  /** Link for first column (rowid added at the end of it)  */
  link: string;
  /** Page a record opens instead (ex: a selection opens its filtered list) */
  recordUrl?: (d: RecordData) => string | null;
  /** Opens a record in place (ex: a side panel) instead of going to its page
   *  (Ctrl/Cmd-click still opens the page) */
  onOpen?: (d: RecordData) => void;
  /** Path to images (image value added at the end of it) */
  iconPath?: string;
  /** Extra cells after the fields (ex: visibility, count of collection records) */
  extraColumns?: ExtraColumn[];
  /** Actions of a row (extra cell on the right) */
  rowActions?: (d: RecordData) => ReactNode;
  /** Cell at the beginning of a row (ex: favorite star) */
  rowLead?: (d: RecordData) => ReactNode;
  /** Checkbox to select the row (first column, before rowLead) */
  rowSelect?: (d: RecordData) => ReactNode;
  /** CSS class of a row (ex: "selected") */
  rowClassName?: (d: RecordData) => string | undefined;
}

const TableBody = ({
  fields,
  data,
  iconPath,
  link,
  recordUrl,
  onOpen,
  extraColumns,
  rowActions,
  rowLead,
  rowSelect,
  rowClassName,
}: TableBodyProps) => {
  const icon = iconPath && (
    <img className="e-icon" src={pixPath + iconPath} alt="" />
  );

  const tableCell = (d: RecordData, f: Field, idx: number) => {
    const value = d[f.id];
    const to = recordUrl?.(d) || link + d.id;
    // - plain click: opened in place (modified clicks keep the link)
    const onClick = onOpen
      ? (e: MouseEvent) => {
          if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
            return;
          e.preventDefault();
          onOpen(d);
        }
      : undefined;
    if (idx === 0) {
      // - First column is a link
      return (
        <td key={f.id}>
          <Link to={to} onClick={onClick}>
            {icon}
            {value ? (
              <FieldValue
                fieldDef={f}
                value={value}
                maxLength={cardMaxLength(f)}
              />
            ) : (
              `(${d.id})`
            )}
          </Link>
          {config.withComments && Number(d._comment_count) > 0 && (
            <Link
              to={link + d.id}
              className="row-comments"
              title={`${d._comment_count} ${Number(d._comment_count) === 1 ? i18n_comments.comment : i18n_comments.comments}`}
            >
              <Icon
                name={Number(d._comment_count) === 1 ? "comment" : "comments"}
                size="small"
                theme="none"
              />
              {d._comment_count}
            </Link>
          )}
        </td>
      );
    }
    if (f.type === ft.image) {
      return (
        <td key={f.id}>
          {value && (
            <Link to={to} onClick={onClick}>
              <FieldValue fieldDef={f} value={value} compact={true} />
            </Link>
          )}
        </td>
      );
    }
    if (f.type === ft.color) {
      return (
        <td key={f.id}>
          <div
            className="evo-color-box"
            id={f.id}
            style={{ backgroundColor: value }}
            title={value}
          />
        </td>
      );
    }
    // } else if (f.type === ft.list) {
    //   const lovMap = getLovMap(f);
    //   return (
    //     <td key={f.id}>
    //       <div className="list-tags">
    //         {(value || []).map((v) => (
    //           <div key={v}>{lovMap[v] || "N/A"}</div>
    //         ))}
    //       </div>
    //     </td>
    //   );
    // }
    let css;
    if (fieldIsNumber(f)) {
      css = "align-right";
    } else if (f.type === ft.bool) {
      css = "td-check";
    } else if (f.type === ft.url) {
      css = "td-url";
    }
    return (
      <td className={css} key={f.id}>
        <FieldValue
          fieldDef={f}
          value={value}
          compact={true}
          maxLength={cardMaxLength(f)}
        />
      </td>
    );
  };

  return (
    <tbody data-testid="tbody">
      {data?.map((d) => (
        <tr key={d.id} className={rowClassName?.(d)}>
          {rowSelect && <td className="td-select">{rowSelect(d)}</td>}
          {rowLead && <td className="td-favorite">{rowLead(d)}</td>}
          {fields.map((f, idx) => tableCell(d, f, idx))}
          {extraColumns?.map((c) => (
            <td key={c.id} className={c.className}>
              {c.render(d)}
            </td>
          ))}
          {rowActions && <td className="td-actions">{rowActions(d)}</td>}
        </tr>
      ))}
    </tbody>
  );
};

export default TableBody;
