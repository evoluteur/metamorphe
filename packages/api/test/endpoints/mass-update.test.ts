import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "../../../core/test/fixtures/models/index.ts";
import { getModel } from "@metamorphe/core/model-manager";
import { sqlMassUpdate, massUpdateOps } from "../../scripts/mass-update.ts";

const m = getModel("todo")!;
const ok = (r: ReturnType<typeof sqlMassUpdate>) => {
  assert.ok(!("error" in r), "error" in r ? r.error : "");
  return r as { sql: string; params: unknown[] };
};

describe("mass update SQL", () => {
  it("sets a value w/ parameters only", () => {
    const q = ok(
      sqlMassUpdate(m, { field: "title", op: "set", value: "x'; DROP TABLE t; --" }, {}),
    );
    assert.ok(!q.sql.includes("DROP"));
    assert.match(q.sql, /^WITH u AS \(UPDATE .* AS t1 SET "title"=\$1 RETURNING 1\)/);
    assert.deepEqual(q.params, ["x'; DROP TABLE t; --"]);
  });

  it("uses the filters and search of the list", () => {
    const q = ok(
      sqlMassUpdate(m, { field: "title", op: "upper" }, { category: "eq.2", search: "abc" }),
    );
    assert.match(q.sql, /SET "title"=UPPER\(t1\."title"\) WHERE/);
    assert.match(q.sql, /t1\."category_id"=\$1/);
    assert.deepEqual(q.params, ["2", "%abc%"]);
  });

  it("previews the first records w/ current and proposed values", () => {
    const q = ok(
      sqlMassUpdate(m, { field: "title", op: "upper", preview: true }, { category: "eq.2" }),
    );
    assert.match(q.sql, /^SELECT t1\.id AS id, t1\."title" AS title, t1\."title" AS c0, UPPER\(t1\."title"\) AS p0 FROM/);
    assert.match(q.sql, /WHERE t1\."category_id"=\$1 ORDER BY t1\.id LIMIT 10$/);
    assert.deepEqual(q.params, ["2"]);
  });

  it("previews the current values while the request is incomplete", () => {
    const q = ok(
      sqlMassUpdate(m, { field: "title", op: "set", preview: true }, { category: "eq.2" }),
    );
    assert.match(q.sql, /t1\."title" AS c0, NULL AS p0 FROM/);
    assert.deepEqual(q.params, ["2"]);
    assert.ok("error" in sqlMassUpdate(m, { field: "nope", preview: true }, {}));
  });

  it("changes several fields at once", () => {
    const q = ok(
      sqlMassUpdate(
        m,
        {
          changes: [
            { field: "title", op: "upper" },
            { field: "duedate", op: "shiftDays", value: "7" },
            { field: "complete", op: "set", value: "true" },
          ],
        },
        { category: "eq.2" },
        undefined,
        5,
      ),
    );
    assert.match(
      q.sql,
      /SET "title"=UPPER\(t1\."title"\), "duedate"=\(t1\."duedate" \+ \$1::integer \* INTERVAL '1 day'\)::date, "complete"=\$2::boolean, updated_by=\$4 WHERE t1\."category_id"=\$3/,
    );
    assert.deepEqual(q.params, [7, true, "2", 5]);
  });

  it("previews several fields, w/o new value for the incomplete ones", () => {
    const q = ok(
      sqlMassUpdate(
        m,
        {
          preview: true,
          changes: [
            { field: "title", op: "lower" },
            { field: "duedate", op: "shiftDays" },
          ],
        },
        {},
      ),
    );
    assert.equal(q.n, 2);
    assert.match(q.sql, /LOWER\(t1\."title"\) AS p0, t1\."duedate" AS c1, NULL AS p1 FROM/);
  });

  it("refuses the same field twice and no change", () => {
    const twice = sqlMassUpdate(
      m,
      { changes: [{ field: "title", op: "upper" }, { field: "title", op: "lower" }] },
      {},
    );
    assert.ok("error" in twice);
    assert.ok("error" in sqlMassUpdate(m, { changes: [] }, {}));
  });

  it("counts only with dryRun", () => {
    const q = ok(sqlMassUpdate(m, { field: "title", op: "lower", dryRun: true }, {}));
    assert.match(q.sql, /^SELECT count\(\*\)::integer AS count FROM .* AS t1$/);
  });

  it("numbers the placeholders across set, filters and visibility", () => {
    const q = ok(
      sqlMassUpdate(
        m,
        { field: "title", op: "replace", value: "a", value2: "b" },
        { category: "eq.2" },
        { id: 5, role: "editor" },
        5,
      ),
    );
    assert.match(q.sql, /REPLACE\(t1\."title", \$1::text, \$2::text\)/);
    assert.match(q.sql, /t1\."category_id"=\$3/);
    assert.match(q.sql, /created_by=\$4/);
    assert.match(q.sql, /updated_by=\$5/);
    assert.deepEqual(q.params.slice(0, 2), ["a", "b"]);
  });

  it("shifts dates by days", () => {
    const q = ok(sqlMassUpdate(m, { field: "duedate", op: "shiftDays", value: "7" }, {}));
    assert.match(q.sql, /INTERVAL '1 day'/);
    assert.deepEqual(q.params, [7]);
  });

  it("refuses invalid requests", () => {
    const bad = (b: object) => assert.ok("error" in sqlMassUpdate(m, b, {}));
    bad({ field: "nope", op: "set", value: "x" });
    bad({ field: "title", op: "clear" }); // required
    bad({ field: "title", op: "add", value: 1 }); // text
    bad({ field: "title", op: "set" }); // no value
    bad({ field: "duedate", op: "shiftDays", value: "1.5" });
    bad({ field: "id", op: "set", value: 1 });
  });

  it("lists the operations of a field", () => {
    assert.ok(massUpdateOps(m.fieldsH!.title).includes("capitalize"));
    assert.ok(!massUpdateOps(m.fieldsH!.title).includes("clear"));
    assert.ok(massUpdateOps(m.fieldsH!.duedate).includes("clear"));
  });
});
