import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  modelFromTable,
  tableModel,
  humanize,
  toId,
  sqlTables,
  sqlColumns,
  sqlConstraints,
  guessTables,
  type DbColumn,
  type DbTableInfo,
} from "../src/db-tables.ts";
import { diffModels, sqlAddSysColumns } from "../src/ddl.ts";
import { normalizeModel, validateModel } from "../src/model-validate.ts";
import config from "../src/config.ts";
import { db } from "../src/db.ts";
import type { Model } from "../src/types.ts";

const col = (column: string, udt: string, more: Partial<DbColumn> = {}) => ({
  column,
  udt,
  nullable: true,
  default: null,
  maxLength: null,
  comment: null,
  ...more,
});

const customers = (more: Partial<DbTableInfo> = {}): DbTableInfo => ({
  table: "customers",
  type: "table",
  readOnly: false,
  comment: null,
  columns: [
    col("customer_id", "int4", { nullable: false, default: "nextval(...)" }),
    col("email", "varchar", { maxLength: 120 }),
    col("full_name", "varchar", { nullable: false, maxLength: 80 }),
    col("country_id", "int4"),
    col("is_vip", "bool", { nullable: false, default: "false" }),
    col("balance", "numeric"),
    col("born", "date"),
    col("joined", "timestamptz"),
    col("notes", "text", { comment: "Notes about the customer\nmore" }),
    col("tags", "_text"),
    col("data", "jsonb"),
    col("photo", "bytea"),
    col("created_at", "timestamp"),
  ],
  pKey: ["customer_id"],
  foreignKeys: [{ column: "country_id", refTable: "country", refColumn: "id" }],
  refColumns: {
    country: [col("id", "int4"), col("code", "bpchar"), col("name", "text")],
  },
  ...more,
});

describe("db-tables: SQL", () => {
  it("queries the schema of the config, w/ parameters", () => {
    assert.deepEqual(sqlTables().params, [config.schema]);
    assert.match(sqlTables().sql, /NOT LIKE 'evol%'/);
    assert.deepEqual(sqlColumns("t").params, [config.schema, "t"]);
    assert.doesNotMatch(sqlColumns("t").sql, /'t'/);
    assert.match(sqlConstraints("t").sql, /contype IN \('p', 'f'\)/);
  });
});

describe("db-tables: names", () => {
  it("humanizes and makes ids", () => {
    assert.equal(humanize("first_name"), "First name");
    assert.equal(toId("First Name"), "first_name");
    assert.equal(toId("2nd"), "f_2nd");
  });
});

describe("db-tables: model from a table", () => {
  it("maps columns to fields", () => {
    const { model, warnings } = modelFromTable(customers());
    assert.equal(model.id, "customers");
    assert.equal(model.table, "customers");
    assert.equal(model.pKey, "customer_id");
    assert.equal(model.title, "Customers");
    assert.equal(model.name, "customer");
    assert.equal(model.namePlural, "customers");
    // - the title first
    assert.equal(model.titleField, "full_name");
    assert.equal(model.fields[0].id, "full_name");
    assert.equal(model.fields[0].required, true);
    assert.equal(model.fields[0].maxLength, 80);
    assert.equal(model.fields[0].inSearch, true);
    const f = (id: string) => model.fields.find((x) => x.id === id)!;
    assert.equal(f("email").type, "email");
    assert.equal(f("is_vip").type, "boolean");
    assert.equal(f("is_vip").required, undefined); // - has a default
    assert.equal(f("balance").type, "decimal");
    assert.equal(f("born").type, "date");
    assert.equal(f("joined").type, "datetime");
    assert.equal(f("notes").type, "textmultiline");
    assert.equal(f("notes").label, "Notes about the customer");
    assert.equal(f("tags").type, "text");
    assert.equal(f("tags").isArray, true);
    assert.equal(f("data").type, "json");
    // - not mapped: primary key, system columns, bytea
    assert.equal(f("customer_id"), undefined);
    assert.equal(f("created_at"), undefined);
    assert.equal(f("photo"), undefined);
    assert.ok(warnings.some((w) => w.includes("photo (bytea)")));
  });

  it("makes foreign keys lists of values", () => {
    const { model } = modelFromTable(customers());
    const f = model.fields.find((x) => x.id === "country_id")!;
    assert.equal(f.type, "lov");
    assert.equal(f.label, "Country");
    assert.equal(f.lovTable, "country");
    assert.equal(f.lovColumn, "name");
    assert.equal(f.object, undefined);
  });

  it("uses the model of the other table when there is one", () => {
    const country = normalizeModel({
      id: "countries",
      table: "country",
      titleField: "label",
      fields: [{ id: "label", type: "text", label: "Label", column: "name" }],
    } as Model);
    const { model } = modelFromTable(customers(), { countries: country });
    const f = model.fields.find((x) => x.id === "country_id")!;
    assert.equal(f.type, "lov");
    assert.equal(f.object, "countries");
    assert.equal(f.lovTable, "country");
    assert.equal(f.lovColumn, "name");
  });

  it("keeps a number when the foreign key is not on 'id'", () => {
    const info = customers({
      foreignKeys: [
        { column: "country_id", refTable: "country", refColumn: "code" },
      ],
    });
    const { model, warnings } = modelFromTable(info);
    assert.equal(
      model.fields.find((x) => x.id === "country_id")!.type,
      "integer",
    );
    assert.ok(warnings.some((w) => w.includes("country.code")));
  });

  it("uses the keys guessed from the names (w/ a warning)", () => {
    const info = customers({
      foreignKeys: [],
      guessedKeys: [
        {
          column: "country_id",
          refTable: "customers_country",
          refColumn: "id",
        },
      ],
      refColumns: {
        customers_country: [col("id", "int4"), col("name", "text")],
      },
    });
    const { model, warnings } = modelFromTable(info);
    const f = model.fields.find((x) => x.id === "country_id")!;
    assert.equal(f.type, "lov");
    assert.equal(f.lovTable, "customers_country");
    assert.ok(
      warnings.some((w) => w.includes("country_id → customers_country")),
    );
    assert.deepEqual(guessTables("wine", "grape"), [
      "wine_grape",
      "grape",
      "grapes",
    ]);
  });

  it("avoids the ids of existing models", () => {
    const other = {
      customers: { id: "customers", fields: [] } as unknown as Model,
    };
    assert.equal(modelFromTable(customers(), other).model.id, "customers_2");
  });

  it("makes views read-only", () => {
    const { model, warnings } = modelFromTable(
      customers({ type: "view", readOnly: true }),
    );
    assert.ok(model.fields.every((f) => f.readOnly && !f.required));
    assert.ok(warnings.some((w) => w.includes("view")));
  });

  it("needs a primary key on one column", () => {
    assert.throws(
      () => modelFromTable(customers({ pKey: [] })),
      /no primary key/,
    );
    assert.throws(
      () => modelFromTable(customers({ pKey: ["a", "b"] })),
      /2 columns/,
    );
  });

  it("proposes a valid model", () => {
    const { model } = modelFromTable(customers());
    const { invalids } = validateModel(normalizeModel(model), {});
    assert.deepEqual(invalids, []);
  });
});

describe("db-tables: tables made by the app (import of a CSV)", () => {
  // - database w/ these tables (primary key "id", no foreign keys)
  const withTables = async (
    tables: Record<string, DbColumn[]>,
    fn: () => Promise<void>,
  ) => {
    const conn = db.conn;
    const many = async (sql: string, params: string[]) => {
      if (sql.includes("information_schema.tables")) {
        return Object.keys(tables).map((table) => ({
          table,
          type: "table",
          readOnly: false,
        }));
      }
      if (sql.includes("information_schema.columns")) return tables[params[1]];
      return [{ name: "pk", kind: "p", column: "id" }];
    };
    db.conn = { many, one: async () => ({ comment: null }) } as any;
    try {
      await fn();
    } finally {
      db.conn = conn;
    }
  };
  const expenses = [
    col("id", "int4"),
    col("name", "text"),
    col("category", "int4"),
    col("item", "int4"),
  ];
  const fieldOf = (m: Model, id: string) => m.fields.find((f) => f.id === id)!;

  it("finds the lists of values of lov fields", async () => {
    await withTables(
      {
        expenses,
        expenses_category: [col("id", "int4"), col("name", "text")],
      },
      async () => {
        const { model, warnings } = await tableModel("expenses");
        const f = fieldOf(model, "category");
        assert.equal(f.type, "lov");
        assert.equal(f.lovTable, "expenses_category");
        assert.equal(f.lovColumn, "name");
        assert.equal(fieldOf(model, "item").type, "integer");
        assert.ok(warnings.some((w) => w.includes("category → expenses_")));
      },
    );
  });

  it("ignores other tables w/ such a name", async () => {
    await withTables(
      {
        expenses,
        expenses_item: [
          col("id", "int4"),
          col("name", "text"),
          col("price", "numeric"),
        ],
      },
      async () => {
        const { model } = await tableModel("expenses");
        assert.equal(fieldOf(model, "item").type, "integer");
      },
    );
  });
});

describe("ddl: model for an existing table", () => {
  it("adds the system columns (existing rows public)", () => {
    const m = normalizeModel(modelFromTable(customers()).model);
    const sql = sqlAddSysColumns(m);
    if (config.wTimestamp) {
      assert.ok(
        sql.includes(
          `ADD COLUMN IF NOT EXISTS ${config.createdDateColumn || "created_at"} timestamp`,
        ),
      );
    }
    if (config.wVisibility && config.wWhoIs) {
      assert.match(sql, /visibility text NOT NULL DEFAULT 'public'/);
      assert.match(sql, /SET DEFAULT 'private'/);
    }
    const d = diffModels(undefined, m);
    if (sql) assert.ok(d.sql.includes(sql));
    assert.equal(d.errors.length, 0);
  });
});
