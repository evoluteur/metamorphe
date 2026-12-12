/*!
 * @metamorphe/core :: utils/model-validate.ts
 * Checks models before they are saved in the database.
 *
 * Models used to be trusted code. Now that they can be edited in the app,
 * every name that ends up in SQL (table, column, lovTable...) is checked here.
 */

import type { Field, Model, Collection } from "./types.ts";
import { arrayTypes } from "./dico.ts";
import { layoutFieldId, upgradeLayout } from "./layout.ts";

export interface Invalid {
  id: string; // - path of the property (ex: "fields[2].column")
  value: unknown;
  condition: string;
}

export interface ValidationResult {
  invalids: Invalid[];
  warnings: string[];
}

// - SQL identifiers (quoted in SQL, but restricted anyway)
export const identifierRegex = /^[A-Za-z_][A-Za-z0-9_]{0,62}$/;
export const isIdentifier = (v: unknown) =>
  typeof v === "string" && identifierRegex.test(v);

// - "position, t1.id desc" (ORDER BY of collections)
const orderByPart = "(t1\\.)?[A-Za-z_][A-Za-z0-9_]{0,62}( (asc|desc))?";
export const orderByRegex = new RegExp(
  `^${orderByPart}(\\s*,\\s*${orderByPart})*$`,
  "i",
);

// - collection ids are not used in SQL (only as keys and in urls)
export const collecIdRegex = /^[A-Za-z_][A-Za-z0-9_-]{0,62}$/;

export const fieldTypeIds = [
  "text",
  "textmultiline",
  "boolean",
  "integer",
  "decimal",
  "money",
  "date",
  "datetime",
  "time",
  "lov",
  "list",
  "html",
  "markdown",
  "formula",
  "email",
  "image",
  "url",
  "color",
  "hidden",
  "json",
  "document",
];

const maxModelSize = 500 * 1024; // - 500 KB of JSON
const maxFields = 500;

// - remove props added by the API or by model preparation (not part of the model)
export function stripComputed(m: Record<string, unknown>): Model {
  const copy: Record<string, unknown> = {};
  Object.keys(m).forEach((k) => {
    if (!k.startsWith("_")) copy[k] = m[k];
  });
  delete copy.fieldsH;
  delete copy.collecsH;
  delete copy.schemaTable;
  delete copy.searchFields;
  const model = copy as unknown as Model;
  if (Array.isArray(model.fields)) {
    model.fields = model.fields.map((f) => {
      if (f && typeof f === "object") {
        const fc = { ...f };
        delete fc.t2;
        return fc;
      }
      return f;
    });
  }
  return model;
}

// - fill in defaults so the stored model is explicit (table, pKey, columns,
// - lovTable). "otherModels" gives the tables of the objects lov fields point to.
export function normalizeModel(
  input: Model,
  otherModels: Record<string, Model> = {},
): Model {
  const m = stripComputed(
    structuredClone(input) as unknown as Record<string, unknown>,
  );
  // - older models: "groups" and fields width -> "layout"
  upgradeLayout(m);
  if (!m.table && m.id) m.table = m.id;
  if (!m.pKey) m.pKey = "id";
  if (Array.isArray(m.fields)) {
    m.fields.forEach((f) => {
      if (
        f &&
        typeof f === "object" &&
        !f.column &&
        !f.onlyUI &&
        f.type !== "formula"
      ) {
        f.column = f.dbcolumn || f.id;
      }
      if (
        f &&
        typeof f === "object" &&
        (f.type === "lov" || f.type === "list") &&
        !f.lovTable &&
        !f.onlyUI
      ) {
        if (f.object) {
          const om = f.object === m.id ? m : otherModels[f.object];
          if (om) f.lovTable = om.table || om.id;
        } else if (m.table) {
          f.lovTable = m.table + "_" + f.id;
        }
      }
      // - key of a linked object's table: its pKey (default "id")
      if (
        f &&
        typeof f === "object" &&
        (f.type === "lov" || f.type === "list") &&
        f.object &&
        !f.lovKey
      ) {
        const om = f.object === m.id ? m : otherModels[f.object];
        if (om?.pKey && om.pKey !== "id") f.lovKey = om.pKey;
      }
    });
  }
  return m;
}

// - a third object links both objects: it has a lov field to each one (ex:
//   "workout_set" to "workout" and "exercise")
export const linksBoth = (link: Model | undefined, a: string, b: string) =>
  !!link &&
  link.id !== a &&
  link.id !== b &&
  [a, b].every((id) =>
    (link.fields || []).some((f) => f?.type === "lov" && f.object === id),
  );

// - check a model (normalized) against the metamodel and the other models
export function validateModel(
  m: Model,
  otherModels: Record<string, Model> = {},
): ValidationResult {
  const invalids: Invalid[] = [];
  const warnings: string[] = [];
  const bad = (id: string, value: unknown, condition: string) =>
    invalids.push({ id, value, condition });
  const ident = (id: string, value: unknown, required = false) => {
    if (value === undefined || value === null || value === "") {
      if (required) bad(id, value, "required");
    } else if (!isIdentifier(value)) {
      bad(id, value, "letters, digits and _ only (not starting w/ a digit)");
    }
  };
  const str = (id: string, value: unknown) => {
    if (value !== undefined && value !== null && typeof value !== "string") {
      bad(id, value, "must be a string");
    }
  };

  if (!m || typeof m !== "object" || Array.isArray(m)) {
    bad("model", m, "must be an object");
    return { invalids, warnings };
  }
  if (JSON.stringify(m).length > maxModelSize) {
    bad("model", null, `must be smaller than ${maxModelSize / 1024} KB`);
  }

  // - Model
  ident("id", m.id, true);
  ident("table", m.table, true);
  ident("pKey", m.pKey, true);
  [
    "title",
    "label",
    "name",
    "namePlural",
    "icon",
    "world",
    "titleFunction",
  ].forEach((p) => str(p, (m as unknown as Record<string, unknown>)[p]));
  if (m.softDelete !== undefined && typeof m.softDelete !== "boolean") {
    bad("softDelete", m.softDelete, "must be true or false");
  }
  if (!m.name) bad("name", m.name, "required");
  if (!m.namePlural) bad("namePlural", m.namePlural, "required");

  // - Fields
  const fields = m.fields;
  if (!Array.isArray(fields) || fields.length === 0) {
    bad("fields", fields, "must be a list w/ at least one field");
    return { invalids, warnings };
  }
  if (fields.length > maxFields) {
    bad("fields", fields.length, `at most ${maxFields} fields`);
  }
  const ids = new Set<string>();
  const columns = new Set<string>();
  fields.forEach((f: Field, idx) => {
    const p = `fields[${idx}]`;
    if (!f || typeof f !== "object") {
      bad(p, f, "must be an object");
      return;
    }
    const pf = `${p} (${f.id})`;
    ident(`${p}.id`, f.id, true);
    if (f.id && ids.has(f.id)) bad(`${p}.id`, f.id, "must be unique");
    ids.add(f.id);
    if (!fieldTypeIds.includes(f.type as string)) {
      bad(`${pf}.type`, f.type, "must be one of " + fieldTypeIds.join(", "));
    }
    if (!f.label) bad(`${pf}.label`, f.label, "required");
    str(`${pf}.label`, f.label);
    // - no table for the Designer models (dataSource): no columns, text ids in lists
    if (!f.onlyUI && f.type !== "formula" && !m.dataSource) {
      ident(`${pf}.column`, f.column, true);
      if (f.column) {
        if (f.column === m.pKey) {
          bad(`${pf}.column`, f.column, "can't be the primary key");
        } else if (columns.has(f.column)) {
          warnings.push(`Column "${f.column}" is used by several fields.`);
        }
        columns.add(f.column);
      }
    }
    ident(`${pf}.lovTable`, f.lovTable);
    ident(`${pf}.lovColumn`, f.lovColumn);
    ident(`${pf}.lovKey`, f.lovKey);
    if (f.type === "lov" || f.type === "list") {
      if (f.object) {
        if (!otherModels[f.object] && f.object !== m.id) {
          bad(`${pf}.object`, f.object, "must be the id of a model");
        }
      } else if (f.list !== undefined) {
        if (!Array.isArray(f.list)) {
          bad(`${pf}.list`, f.list, "must be a list of { id, text }");
        } else {
          (f.list as { id: unknown; text: unknown; icon?: unknown }[]).forEach(
            (item, i) => {
              if (
                !item ||
                (!m.dataSource && !Number.isInteger(Number(item.id)))
              ) {
                bad(`${pf}.list[${i}].id`, item?.id, "must be an integer");
              }
              if (typeof item?.text !== "string") {
                bad(`${pf}.list[${i}].text`, item?.text, "must be a string");
              }
              if (item?.icon !== undefined)
                str(`${pf}.list[${i}].icon`, item.icon);
            },
          );
        }
      }
    }
    if (f.schema !== undefined) {
      if (f.type !== "json") {
        bad(`${pf}.schema`, f.schema, 'only for fields of type "json"');
      } else if (
        !f.schema ||
        typeof f.schema !== "object" ||
        Array.isArray(f.schema)
      ) {
        bad(`${pf}.schema`, f.schema, "must be a JSON Schema (an object)");
      }
    }
    if (f.pii !== undefined && typeof f.pii !== "boolean") {
      bad(`${pf}.pii`, f.pii, "must be true or false");
    }
    if (f.isArray !== undefined && typeof f.isArray !== "boolean") {
      bad(`${pf}.isArray`, f.isArray, "must be true or false");
    } else if (f.isArray && !arrayTypes.includes(f.type as string)) {
      bad(
        `${pf}.isArray`,
        f.isArray,
        "only for types " + arrayTypes.join(", "),
      );
    }
    // - lov w/ many values: ids of records of another object ("object"), or
    // - of the values of its list (its own table of values, as w/ one value)
    // - input of the field ("slider": a number between min and max)
    if (f.widget !== undefined) {
      if (f.widget !== "slider") {
        bad(`${pf}.widget`, f.widget, 'must be "slider"');
      } else if ((f.type !== "integer" && f.type !== "decimal") || f.isArray) {
        bad(`${pf}.widget`, f.widget, "only for types integer and decimal");
      } else if (
        typeof f.min !== "number" ||
        typeof f.max !== "number" ||
        f.min >= f.max
      ) {
        bad(`${pf}.widget`, f.widget, "needs min and max (min < max)");
      }
    }
    ["minLength", "maxLength", "min", "max", "cardMaxLength"].forEach((k) => {
      const v = (f as unknown as Record<string, unknown>)[k];
      if (v !== undefined && v !== null && typeof v !== "number") {
        bad(`${pf}.${k}`, v, "must be a number");
      }
    });
    if (
      typeof f.cardMaxLength === "number" &&
      (f.cardMaxLength < 0 || !Number.isInteger(f.cardMaxLength))
    ) {
      bad(`${pf}.cardMaxLength`, f.cardMaxLength, "must be 0 or more");
    }
    if (f.regExp) {
      try {
        new RegExp(f.regExp);
      } catch {
        bad(`${pf}.regExp`, f.regExp, "must be a valid regular expression");
      }
    }
  });

  if (m.titleField && !ids.has(m.titleField)) {
    bad("titleField", m.titleField, "must be the id of a field");
  }
  // - second-class object: "parent" is its lov field to another object, or
  //   the id of another object w/ a lov field linking to this one (ex: the
  //   actors of the movies: "actors" of "movie" links to "actor"), or linked
  //   to this one through a third object (ex: the exercises of the workouts:
  //   "workout_set" has a lov field to "workout" and one to "exercise")
  if (m.parent !== undefined && m.parent !== null && m.parent !== "") {
    const fp = Array.isArray(m.fields)
      ? m.fields.find((f) => f?.id === m.parent)
      : undefined;
    const po = fp ? undefined : otherModels[m.parent];
    if (fp) {
      if (fp.type !== "lov" || !fp.object || fp.isArray || fp.object === m.id) {
        bad(
          "parent",
          m.parent,
          "must be the id of a lov field linking to another object",
        );
      } else if (!otherModels[fp.object]) {
        bad("parent", m.parent, `"${fp.object}" is not a model`);
      }
    } else if (!po || m.parent === m.id) {
      bad(
        "parent",
        m.parent,
        "must be the id of a lov field linking to another object, or of an object linking to this one",
      );
    } else if (
      !(po.fields || []).some((f) => f?.type === "lov" && f.object === m.id) &&
      !Object.values(otherModels).some((o) => linksBoth(o, po.id, m.id))
    ) {
      bad(
        "parent",
        m.parent,
        `"${m.parent}" has no lov field linking to "${m.id}", and no object links them`,
      );
    }
  }
  if (Array.isArray(m.searchFields)) {
    m.searchFields.forEach((fid, i) => {
      if (!ids.has(fid)) bad(`searchFields[${i}]`, fid, "must be a field id");
    });
  }

  // - Layout of the Browse and Edit views (only used by the UI)
  if (m.layout !== undefined) {
    if (!Array.isArray(m.layout)) {
      bad("layout", m.layout, "must be a list");
    } else {
      (
        m.layout as { id?: string; type?: string; fields?: unknown[] }[]
      ).forEach((g, idx) => {
        // - a tab: its panels are the ones after it (no fields)
        if (g?.type === "tab") {
          if (g.fields !== undefined && !Array.isArray(g.fields)) {
            bad(`layout[${idx}].fields`, g.fields, "must be a list");
          }
          return;
        }
        if (g?.type !== undefined && g.type !== "panel") {
          bad(`layout[${idx}].type`, g.type, 'must be "panel" or "tab"');
          return;
        }
        if (!g || !Array.isArray(g.fields)) {
          bad(
            `layout[${idx}].fields`,
            g?.fields,
            "must be a list of field ids",
          );
          return;
        }
        g.fields.forEach((e, i) => {
          const fid = layoutFieldId(e);
          if (!fid) {
            bad(
              `layout[${idx}].fields[${i}]`,
              e,
              "must be a field id or { id, width }",
            );
            return;
          }
          const w = (e as { width?: unknown }).width;
          if (
            typeof e === "object" &&
            w !== undefined &&
            !(Number.isInteger(w) && (w as number) >= 1 && (w as number) <= 12)
          ) {
            bad(
              `layout[${idx}].fields[${i}].width`,
              w,
              "must be a number of columns from 1 to 12",
            );
          }
          if (!ids.has(fid)) {
            warnings.push(
              `Panel "${g.id || idx}" has an unknown field "${fid}".`,
            );
          }
        });
      });
    }
  }

  // - Collections
  if (m.collections !== undefined) {
    if (!Array.isArray(m.collections)) {
      bad("collections", m.collections, "must be a list");
    } else {
      m.collections.forEach((c: Collection, idx) => {
        const p = `collections[${idx}]`;
        if (!c?.id || !collecIdRegex.test(c.id)) {
          bad(`${p}.id`, c?.id, "letters, digits, _ and - only");
        }
        ident(`${p}.table`, c?.table);
        ident(`${p}.column`, c?.column);
        if (c?.orderBy && !orderByRegex.test(c.orderBy)) {
          bad(
            `${p}.orderBy`,
            c.orderBy,
            'column names (ex: "position, t1.id desc")',
          );
        }
        if (c?.object && !otherModels[c.object] && c.object !== m.id) {
          bad(`${p}.object`, c.object, "must be the id of a model");
        }
        if (!c?.object && !c?.table) {
          bad(`${p}.object`, c?.object, 'required (or "table")');
        }
      });
    }
  }

  // - Actions ("addTo": the record added to a list, in a link model)
  if (m.actions !== undefined) {
    if (!Array.isArray(m.actions)) {
      bad("actions", m.actions, "must be a list");
    } else {
      m.actions.forEach((a, idx) => {
        const p = `actions[${idx}]`;
        if (!a?.id) bad(`${p}.id`, a?.id, "required");
        if (a?.type !== "addTo") bad(`${p}.type`, a?.type, 'must be "addTo"');
        if (!a?.label) bad(`${p}.label`, a?.label, "required");
        // - the link model: another one, or this one (ex: on a playlist
        //   track, "playlist_track" w/ "from": "track")
        const link = !a?.object
          ? undefined
          : a.object === m.id
            ? m
            : otherModels[a.object];
        if (!link) {
          bad(`${p}.object`, a?.object, "must be the id of a model");
          return;
        }
        const linkField = (id: unknown) =>
          link.fields?.find((f) => f.id === id);
        // - the object added: this one, or the one of its field "from"
        let added: string | null = m.id;
        if (a.from !== undefined) {
          const fFrom = m.fields?.find((f) => f.id === a.from);
          if (!fFrom || fFrom.type !== "lov" || !fFrom.object) {
            bad(`${p}.from`, a.from, "must be a field linking to an object");
            added = null;
          } else {
            added = fFrom.object;
          }
        }
        const fRecord = linkField(a.field);
        if (
          added &&
          (!fRecord || fRecord.type !== "lov" || fRecord.object !== added)
        ) {
          bad(
            `${p}.field`,
            a.field,
            `must be a field of "${a.object}" linking to "${added}"`,
          );
        }
        const fList = linkField(a.target);
        if (!fList || fList.type !== "lov" || !fList.object) {
          bad(
            `${p}.target`,
            a.target,
            `must be a field of "${a.object}" linking to an object`,
          );
        }
        if (a.order !== undefined && !linkField(a.order)) {
          bad(`${p}.order`, a.order, `must be a field of "${a.object}"`);
        }
      });
    }
  }

  return { invalids, warnings };
}

export default {
  normalizeModel,
  validateModel,
  stripComputed,
  isIdentifier,
};
