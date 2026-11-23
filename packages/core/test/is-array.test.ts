import { describe, it } from "node:test";
import assert from "node:assert/strict";
import sqls, { pgArrayLiteral } from "../src/sql-select.ts";
import { pgType, diffModels } from "../src/ddl.ts";
import { sqlArrayFilter } from "../src/list.ts";
import { fieldIsArray, fieldIsText } from "../src/dico.ts";
import {
  normalizeModel,
  validateModel,
} from "../src/model-validate.ts";
import type { Field, Model } from "../src/types.ts";
// - what namedValues reads from a request
type Request = { body?: Record<string, unknown>; user?: { id: number } | null };

// - namedValues w/ the body and the user of a request
const nv = (m: Model, r: Request, action: string) =>
  sqls.namedValues(m, r.body, action, r.user?.id ?? null);

const tags = {
  id: "tags",
  column: "f_tags",
  type: "text",
  label: "Tags",
  isArray: true,
  maxLength: 5,
} as Field;
const scores = {
  id: "scores",
  column: "f_scores",
  type: "integer",
  label: "Scores",
  isArray: true,
  max: 10,
} as Field;

const model = (fields: Field[]) =>
  ({ id: "m", name: "m", namePlural: "ms", fields }) as Model;
const req = (body: Record<string, unknown>) => ({ body }) as Request;

describe("isArray: dico", () => {
  it("only for some types", () => {
    assert.equal(fieldIsArray(tags), true);
    assert.equal(fieldIsArray({ ...tags, isArray: false }), false);
    assert.equal(fieldIsArray({ ...tags, type: "boolean" }), false);
  });
  it("a list of texts is not a text field", () => {
    assert.equal(fieldIsText(tags), false);
  });
});

describe("isArray: column type", () => {
  it("is a Postgres array", () => {
    assert.equal(pgType(tags), "text[]");
    assert.equal(pgType(scores), "integer[]");
    assert.equal(pgType({ ...tags, isArray: false }), "text");
  });
  it("can't be turned on for a column holding data", () => {
    const oldM = normalizeModel(model([{ ...tags, isArray: false }]));
    const newM = normalizeModel(model([tags]));
    assert.equal(diffModels(oldM, newM).errors.length, 1);
  });
});

describe("isArray: values", () => {
  it("are saved as an array literal", () => {
    assert.equal(pgArrayLiteral(["a", 'b "c"', "d\\e"]), '{"a","b \\"c\\"","d\\\\e"}');
    const q = nv(model([tags]), req({ tags: ["a", "", "b"] }), "insert");
    assert.deepEqual(q.values.slice(0, 1), ['{"a","b"}']);
    assert.equal(q.invalids, null);
  });
  it("empty list is null", () => {
    const q = nv(model([tags]), req({ tags: [] }), "insert");
    assert.equal(q.values[0], null);
  });
  it("are validated", () => {
    const inv = (f: Field, v: unknown) =>
      nv(model([f]), req({ [f.id]: v }), "insert").invalids?.[0]
        ?.condition;
    assert.equal(inv(tags, "abc"), "must be a list");
    assert.equal(inv(tags, ["toolong"]), "maxLength = 5");
    assert.equal(inv(scores, [1, "x"]), "must be a list of numbers");
    assert.equal(inv(scores, [1.5]), "must be a list of integers");
    assert.equal(inv(scores, [11]), "max = 10");
    assert.equal(inv({ ...tags, required: true }, []), "required");
    assert.equal(inv(scores, [1, "2"]), undefined);
  });
});

describe("isArray: filters", () => {
  it("one of the values", () => {
    const ps: unknown[] = [];
    const w = sqlArrayFilter(scores, "eq", "3", ps);
    assert.equal(w, '$1 = ANY(t1."f_scores")');
    assert.deepEqual(ps, ["3"]);
  });
  it("text values: case insensitive, contains", () => {
    const ps: unknown[] = [];
    assert.ok(sqlArrayFilter(tags, "eq", "Red", ps)!.includes("unnest"));
    assert.ok(
      sqlArrayFilter(tags, "ct", "re", ps)!.startsWith(
        `array_to_string(t1."f_tags", ' ') ILIKE $2`,
      ),
    );
    assert.deepEqual(ps, ["Red", "%re%"]);
  });
  it("empty list", () => {
    assert.ok(sqlArrayFilter(tags, "null", "", [])!.includes("cardinality"));
    assert.equal(sqlArrayFilter(tags, "gt", "1", []), null);
  });
});

describe("isArray: model validation", () => {
  const invalids = (f: Field) =>
    validateModel(normalizeModel(model([f]))).invalids.map((i) => i.condition);
  it("ok for allowed types", () => {
    assert.deepEqual(invalids(tags), []);
  });
  it("refused for other types", () => {
    assert.match(invalids({ ...tags, type: "boolean" })[0], /^only for types/);
    assert.deepEqual(invalids({ ...tags, isArray: "yes" as unknown as boolean }), [
      "must be true or false",
    ]);
  });
});
