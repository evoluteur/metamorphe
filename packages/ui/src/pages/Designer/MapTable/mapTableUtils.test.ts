import type { TableModel } from "types/api";
import { buildModel, configOf, problemOf, typeOptions } from "./mapTableUtils";

const proposal = (): TableModel => ({
  model: {
    id: "customers",
    title: "Customers",
    name: "customer",
    namePlural: "customers",
    table: "customers",
    pKey: "customer_id",
    titleField: "full_name",
    active: true,
    fields: [
      {
        id: "full_name",
        type: "text",
        label: "Full name",
        column: "full_name",
      },
      {
        id: "country_id",
        type: "lov",
        label: "Country",
        column: "country_id",
        lovTable: "country",
        lovColumn: "name",
      },
      { id: "notes", type: "textmultiline", label: "Notes", column: "notes" },
    ],
  } as unknown as TableModel["model"],
  warnings: [],
});

describe("mapTableUtils", () => {
  it("offers the types stored in the same kind of column", () => {
    expect(typeOptions({ id: "a", type: "email" })).toContain("text");
    expect(typeOptions({ id: "a", type: "lov" })).toEqual(["lov", "integer"]);
    expect(typeOptions({ id: "a", type: "integer" })).toEqual(["integer"]);
    expect(typeOptions({ id: "a", type: "date" })).toEqual(["date"]);
  });

  it("builds the model w/ the changes of the user", () => {
    const p = proposal();
    const c = configOf(p);
    c.id = "clients";
    c.world = "sales";
    c.fields[0].label = "Name";
    c.fields[1].type = "integer"; // - no longer a list of values
    c.fields[2].include = false;
    expect(problemOf(c)).toBe("");
    const m = buildModel(p, c);
    expect(m.id).toBe("clients");
    expect(m.world).toBe("sales");
    expect(m.table).toBe("customers");
    expect(m.pKey).toBe("customer_id");
    expect(m.titleField).toBe("full_name");
    const fields = m.fields as unknown as Record<string, unknown>[];
    expect(fields.map((f) => f.id)).toEqual(["full_name", "country_id"]);
    expect(fields[0].label).toBe("Name");
    expect(fields[1]).toMatchObject({ type: "integer", column: "country_id" });
    expect(fields[1].lovTable).toBeUndefined();
  });

  it("keeps the title when its id changes, or uses the first text field", () => {
    const p = proposal();
    const c = configOf(p);
    c.fields[0].id = "name";
    expect(buildModel(p, c).titleField).toBe("name");
    c.fields[0].include = false;
    expect(buildModel(p, c).titleField).toBe("country_id");
  });

  it("finds the problems", () => {
    const c = configOf(proposal());
    expect(problemOf({ ...c, id: "1x" })).toBe("id");
    expect(problemOf({ ...c, name: " " })).toBe("name");
    expect(
      problemOf({
        ...c,
        fields: c.fields.map((f) => ({ ...f, include: false })),
      }),
    ).toBe("fields");
    c.fields[1].id = "full_name";
    expect(problemOf(c)).toBe("field:country_id");
  });
});
