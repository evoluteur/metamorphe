/*!
 * @metamorphe/core :: utils/sql-select.t
 */

import {
  fieldIsArray,
  fieldIsNumber,
  fieldTypes as ft,
} from "@metamorphe/core/dico";
import { isAnonymized } from "@metamorphe/core/pii";
import config from "./config.ts";
import type { Field, Model, Collection } from "@metamorphe/core/types";

const defaultPageSize = config.pageSize || 50;
const schema = '"' + (config.schema || "metamorphe") + '"';

// - lov w/ many values (isArray): ids of records of another object
export const isLovArray = (f: Field) => f.type === ft.lov && fieldIsArray(f);

// - names of the records of a lov w/ many values, in the order of the ids
// - (col: the column, w/ its table alias)
// - key column of the table of a lov (lovKey, default "id")
export const lovKeyCol = (f: Partial<Field>) =>
  f.lovKey ? `"${f.lovKey}"` : "id";

const lovArrayNames = (f: Field, col: string) =>
  `(SELECT array_agg(lx."${f.lovColumn || "name"}" ORDER BY array_position(${col}, lx.${lovKeyCol(f)}))` +
  ` FROM ${schema}."${f.lovTable}" AS lx WHERE lx.${lovKeyCol(f)} = ANY(${col}))`;
const defaultMaxPageSize = 1000;

// - escape LIKE/ILIKE wildcards so user text is matched literally ("50%" -> "50\\%")
export const likeEscape = (s: string) => s.replace(/[\\%_]/g, "\\$&");

// - "contains" pattern for ILIKE search (empty search matches everything)
export const likeContains = (search?: string | null) =>
  search ? `%${likeEscape(search)}%` : "%";

// - page size from the query string, within 1 and config.maxPageSize
export function pageSizeParam(value?: string | null) {
  const max = config.maxPageSize || defaultMaxPageSize;
  const n = parseInt(value || "", 10);
  if (!Number.isFinite(n) || n < 1) {
    return Math.min(defaultPageSize, max);
  }
  return Math.min(n, max);
}

// - page number from the query string (0 based, never negative)
export function pageParam(value?: string | null) {
  const n = parseInt(value || "0", 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// - SQL for a single field/column in update/create/order
const columnName = {
  update: (f: Field, idx: number) => `"${f.column}"=$${idx}`,

  insert: (f: Field) => f.column,

  order: (f: Field) => {
    // - generate sql ORDER BY clause (for 1 field)
    if (f) {
      if (f.type === ft.lov && f.lovTable) {
        return `"${f.id}_txt"`;
      } else {
        const col = 't1."' + f.column + '"';
        if (f.type === ft.bool) {
          return "CASE WHEN " + col + "=TRUE THEN TRUE ELSE FALSE END";
        } else if (f.type === ft.text && !fieldIsArray(f)) {
          // TODO: better way?
          return "LOWER(" + col + ")";
        }
        return col;
      }
    }
    return "";
  },
};

// - concatenate SQL query
function sqlQuery(q: {
  select: string;
  from: string;
  where: string[];
  group?: string;
  order?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = "SELECT " + q.select + " FROM " + q.from;
  if (q.where.length) {
    sql += " WHERE " + q.where.join(" AND ");
  }
  if (q.group) {
    sql += " GROUP BY " + q.group;
  }
  if (q.order) {
    sql += " ORDER BY " + q.order;
  }
  sql += " LIMIT " + (q.limit || defaultPageSize);
  if (q.offset) {
    sql += " OFFSET " + parseInt(String(q.offset), 10);
  }
  return sql;
}

// - returns the SELECT clause for SQL queries
function select(
  fields: Field[],
  collecs: Collection[] | false | null | undefined,
  table: boolean | string | null,
  action?: string,
) {
  const sqlfs: string[] = [];
  const tQuote = table ? 't1."' : '"';

  if (fields) {
    fields.forEach(function (f) {
      if (isLovArray(f) && action !== "C" && action !== "U") {
        // - many records: their names (no join)
        if (f.lovTable) {
          sqlfs.push(
            lovArrayNames(f, `${tQuote}${f.column}"`) + ` AS "${f.id}_txt"`,
          );
        }
      } else if (f.type === ft.lov && action !== "C" && action !== "U") {
        sqlfs.push(
          f.t2 +
            "." +
            (f.lovColumn ? f.lovColumn : "name") +
            ` AS "${f.id}_txt"`,
        );
        if (f.lovIcon) {
          sqlfs.push(f.t2 + '.icon AS "' + f.id + '_icon"');
        }
      }
      let sql = tQuote + f.column + '"';
      if (f.type === ft.money) {
        sql += "::numeric::float8";
      }
      if (f.column && f.id != f.column) {
        sql += ` AS "${f.id}"`;
      }
      sqlfs.push(sql);
    });
  }
  return sqlfs.join(",");
}

// - Postgres array literal for a list of values (ex: ["a", "b"] -> '{"a","b"}').
// - Sent as a parameter (untyped string), Postgres casts it to the column type.
export const pgArrayLiteral = (items: unknown[]) =>
  "{" +
  items
    .map((item) => '"' + String(item).replace(/[\\"]/g, "\\$&") + '"')
    .join(",") +
  "}";

// - checks the items of a field w/ isArray, returns the invalid condition (or null)
export function arrayInvalid(f: Field, items: unknown[]): string | null {
  for (const item of items) {
    if (f.type === ft.lov) {
      // - ids of records
      const n = Number(item);
      if (typeof item === "boolean" || !Number.isInteger(n) || n < 1) {
        return "must be a list of ids";
      }
    } else if (fieldIsNumber({ ...f, isArray: false })) {
      const n = Number(item);
      if (
        typeof item === "boolean" ||
        String(item).trim() === "" ||
        !Number.isFinite(n)
      ) {
        return "must be a list of numbers";
      }
      if (f.type === ft.int && !Number.isInteger(n)) {
        return "must be a list of integers";
      }
      if (f.min != null && n < f.min) return "min = " + f.min;
      if (f.max != null && n > f.max) return "max = " + f.max;
    } else {
      if (typeof item === "object") {
        return "must be a list of values";
      }
      const sv = String(item);
      if (f.type === ft.date && isNaN(new Date(sv).getTime())) {
        return "must be a list of dates";
      }
      if (f.maxLength && sv.length > f.maxLength)
        return "maxLength = " + f.maxLength;
      if (f.minLength && sv.length < f.minLength)
        return "minLength = " + f.minLength;
      if (f.regExp && !new RegExp(f.regExp).test(sv))
        return "regExp = " + f.regExp;
    }
  }
  return null;
}

// - returns lists of names, values, invalids (for Insert or Update)
// - names and values to save from a body (insert or update); userId: the
// - user saving (for the "who-is" columns)
function namedValues(
  m: Model,
  body: Record<string, unknown> | undefined,
  action: string,
  userId: number | null = null,
) {
  const data = body || {};
  const fnName = columnName[action as keyof typeof columnName] as (
    f: Field,
    idx: number,
  ) => string | undefined;
  const ns: (string | undefined)[] = [];
  const vs: unknown[] = [];
  const invalids: { id: string; value: unknown; condition: string }[] = [];

  function addInvalid(fid: string, value: unknown, condition: string) {
    invalids.push({
      id: fid,
      value: value,
      condition: condition,
    });
  }

  m.fields.forEach(function (f) {
    if (f.column != "id" && f.type != "formula" && !f.readOnly) {
      let fv: unknown = data[f.id];
      // - personal information sent back as received (anonymized): unchanged
      if (f.pii && isAnonymized(f, fv)) {
        return;
      }
      if (fv !== null && fv !== undefined && fieldIsArray(f)) {
        // - many values: a list (empty items are dropped, empty list is null)
        if (!Array.isArray(fv)) {
          addInvalid(f.id, fv, "must be a list");
        } else {
          const items = fv
            // - lov: { id, name } or the id
            .map((item) =>
              f.type === ft.lov && item && typeof item === "object"
                ? (item as { id?: unknown }).id
                : item,
            )
            .filter(
              (item) => item !== null && item !== undefined && item !== "",
            );
          const condition = arrayInvalid(f, items);
          if (condition) {
            addInvalid(f.id, fv, condition);
          } else if (f.required && items.length === 0) {
            addInvalid(f.id, fv, "required");
          }
          vs.push(items.length ? pgArrayLiteral(items) : null);
          ns.push(fnName(f, vs.length));
        }
      } else if (fv !== null && fv !== undefined) {
        const isNum = fieldIsNumber(f);
        if (fv === "" && isNum) {
          fv = null;
        }
        switch (f.type) {
          case ft.bool:
            if (f.required && fv === "false") {
              addInvalid(f.id, fv, "required");
            }
            vs.push(fv && fv !== "false" ? "TRUE" : "FALSE");
            ns.push(fnName(f, vs.length));
            break;
          case ft.date:
          case ft.time:
          case "datetime": // TODO: date validation
          case ft.lov:
            vs.push(!fv ? null : fv);
            ns.push(fnName(f, vs.length));
            break;
          default:
            if (fieldIsNumber(f)) {
              if (f.min && (fv as number) < f.min) {
                addInvalid(f.id, fv, "min = " + f.min);
              }
              if (f.max && (fv as number) > f.max) {
                addInvalid(f.id, fv, "max = " + f.max);
              }
            }
            if (!isNum) {
              if (f.maxLength && (fv as string).length > f.maxLength) {
                addInvalid(f.id, fv, "maxLength = " + f.maxLength);
              }
              if (f.minLength && (fv as string).length < f.minLength) {
                addInvalid(f.id, fv, "minLength = " + f.minLength);
              }
            }
            vs.push(fv);
            ns.push(fnName(f, vs.length));
        }
      } else if (f.required && action === "insert") {
        addInvalid(f.id, fv, "required");
      }
    }
  });
  // - "who-is" columns: the logged-in user (never values from the request)
  if (config.wWhoIs && userId !== null) {
    const whoIs =
      action === "insert" ? ["created_by", "updated_by"] : ["updated_by"];
    whoIs.forEach((column) => {
      vs.push(userId);
      ns.push(
        fnName({ id: column, column, type: "integer" } as Field, vs.length),
      );
    });
  }
  if (m.collections) {
    m.collections.forEach(function (f) {
      const fv = data[f.id];
      if (fv != null) {
        vs.push(JSON.stringify(fv));
        ns.push(fnName(f as unknown as Field, vs.length));
      }
    });
  }
  return {
    names: ns,
    values: vs,
    invalids: invalids.length > 0 ? invalids : null,
  };
}

// - returns sql (obj) ORDER BY clause for many fields
// - aliases: columns of the selection allowed too (ex: "_favorite")
function sqlOrderFields(m: Model, fullOrder: string, aliases: string[] = []) {
  const qos = fullOrder.split(",");

  return qos
    .map(function (qo) {
      const ows = qo.split(".");
      const f = m.fieldsH![ows[0]];
      const col = f
        ? columnName.order(f)
        : aliases.includes(ows[0])
          ? ows[0]
          : "id"; // -- sort by id if invalid param

      if (ows.length === 1) {
        return col;
      } else {
        return col + (ows[1] === "desc" ? " DESC" : " ASC");
      }
    })
    .join(",");
}

// - returns SQL list of joined tables for lov fields
function sqlFromLOVs(fields: Field[], schema: string) {
  let sql = "";

  fields.forEach(function (f) {
    if (f.type === "lov" && f.lovTable && !fieldIsArray(f)) {
      sql +=
        ` LEFT JOIN ${schema}."${f.lovTable}" AS ${f.t2}` +
        ` ON t1."${f.column}"=${f.t2}.${lovKeyCol(f)}`;
    }
  });
  return sql;
}

export default {
  select,
  namedValues,
  sqlOrderFields,
  sqlFromLOVs,
  sqlQuery,
};
