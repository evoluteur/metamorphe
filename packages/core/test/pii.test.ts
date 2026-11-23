import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  anonymize,
  anonymizeEmail,
  anonymizeRecords,
  anonymizeText,
  isAnonymized,
} from "../src/pii.ts";
import sqls from "../src/sql-select.ts";
import { sqlFilters } from "../src/list.ts";
import { prepModel } from "../src/model-manager.ts";
import { validateModel } from "../src/model-validate.ts";
import type { Field, Model } from "../src/types.ts";
// - what namedValues reads from a request
type Request = { body?: Record<string, unknown>; user?: { id: number } | null };

// - namedValues w/ the body and the user of a request
const nv = (m: Model, r: Request, action: string) =>
  sqls.namedValues(m, r.body, action, r.user?.id ?? null);

const f = (id: string, type: string, extra: Partial<Field> = {}): Field =>
  ({ id, column: id, type, label: id, ...extra }) as Field;

const name = f("name", "text", { pii: true, inSearch: true });
const email = f("email", "email", { pii: true });
const phones = f("phones", "text", { pii: true, isArray: true });
const birth = f("birth", "date", { pii: true });
const city = f("city", "text", { inSearch: true });
const status = f("status", "lov", { pii: true, lovTable: "statuses" });

const model = () =>
  ({
    id: "person",
    name: "person",
    namePlural: "persons",
    table: "person",
    fields: [name, email, phones, birth, city, status].map((x) => ({ ...x })),
  }) as Model;

describe("pii: anonymize", () => {
  it("texts: first letter of each word", () => {
    assert.equal(anonymizeText("John Doe"), "J*** D***");
    assert.equal(anonymizeText("J. R. R."), "J*** R*** R***");
    assert.equal(anonymizeText("a b"), "a b");
  });
  it("emails", () => {
    assert.equal(anonymizeEmail("john.doe@gmail.com"), "j***@g***.com");
    assert.equal(anonymizeEmail("x@mail.co.uk"), "x@m***.uk");
  });
  it("by type: other types are not sent", () => {
    assert.equal(anonymize(email, "jo@hey.org"), "j***@h***.org");
    assert.deepEqual(anonymize(phones, ["555 1234", "555 9876"]), [
      "5*** 1***",
      "5*** 9***",
    ]);
    assert.equal(anonymize(birth, "1970-01-01"), null);
    assert.equal(anonymize(name, null), null);
    assert.equal(anonymize(name, ""), "");
  });
  it("is idempotent", () => {
    const once = anonymize(email, "john@gmail.com");
    assert.equal(anonymize(email, once), once);
    assert.equal(anonymizeText("J*** D***"), "J*** D***");
  });
  it("tells values still anonymized", () => {
    assert.equal(isAnonymized(name, "J*** D***"), true);
    assert.equal(isAnonymized(name, "Jane Doe"), false);
    assert.equal(isAnonymized(email, "j***@g***.com"), true);
    assert.equal(isAnonymized(phones, ["5*** 1***"]), true);
    assert.equal(isAnonymized(phones, ["5*** 1***", "555 0000"]), false);
    assert.equal(isAnonymized(name, null), false);
  });
});

describe("pii: records", () => {
  it("anonymizes pii fields only (lov: the label, not the id)", () => {
    const rows = [
      {
        name: "John Doe",
        email: "john@gmail.com",
        birth: "1970-01-01",
        city: "Paris",
        status: 2,
        status_txt: "Very Important",
      },
    ];
    anonymizeRecords(model().fields, rows);
    assert.deepEqual(rows[0], {
      name: "J*** D***",
      email: "j***@g***.com",
      birth: null,
      city: "Paris",
      status: 2,
      status_txt: "V*** I***",
    });
  });
  it("one record", () => {
    const r = anonymizeRecords(model().fields, { name: "Ann Lee" });
    assert.equal(r.name, "A*** L***");
  });
});

describe("pii: saving", () => {
  const req = (body: Record<string, unknown>) => ({ body }) as Request;
  it("values sent back anonymized are not saved", () => {
    const q = nv(
      model(),
      req({ name: "J*** D***", email: "new@mail.com", city: "Lyon" }),
      "update",
    );
    assert.ok(!q.names.some((n) => n?.includes('"name"')));
    assert.ok(q.values.includes("new@mail.com"));
    assert.ok(q.values.includes("Lyon"));
  });
  it("new values are saved", () => {
    const q = nv(model(), req({ name: "Jane Doe" }), "update");
    assert.ok(q.values.includes("Jane Doe"));
  });
});

describe("pii: search, filters, charts, stats", () => {
  it("not in search", () => {
    const m = prepModel(model())!;
    assert.deepEqual(m.searchFields, ["city"]);
  });
  it("no charts and stats", () => {
    const m = prepModel(model())!;
    assert.equal(m.fieldsH!.name.noCharts, true);
    assert.equal(m.fieldsH!.name.noStats, true);
    assert.equal(m.fieldsH!.city.noStats, undefined);
  });
  it("no filters", () => {
    const m = prepModel(model())!;
    const ps: unknown[] = [];
    const ws = sqlFilters(m, { name: "eq.John", city: "eq.Paris" }, ps);
    assert.equal(ws.length, 1);
    assert.deepEqual(ps, ["Paris"]);
  });
  it("is a boolean", () => {
    const m = model();
    (m.fields[0] as unknown as Record<string, unknown>).pii = "yes";
    const { invalids } = validateModel(m);
    assert.ok(invalids.some((i) => i.id.endsWith(".pii")));
  });
});
