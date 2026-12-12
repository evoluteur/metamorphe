import {
  handfulIds,
  viewKindOf,
  viewQuerySearch,
  isDraftView,
  isViewMessage,
  safeRecordId,
  viewPayload,
  viewSrcDoc,
  viewVisibleTo,
} from "./customViews";
import type { Model } from "types/model";

describe("custom views", () => {
  it("shows a view to all roles, or to the roles it lists", () => {
    expect(viewVisibleTo(null, "viewer")).toBe(true);
    expect(viewVisibleTo([], "viewer")).toBe(true);
    const roles = [
      { id: 2, name: "Editor" },
      { id: 4, name: "Admin" },
    ];
    expect(viewVisibleTo(roles, "editor")).toBe(true);
    expect(viewVisibleTo(roles, "viewer")).toBe(false);
    expect(viewVisibleTo([3], "designer")).toBe(true);
    expect(viewVisibleTo(roles, null)).toBe(false);
  });

  it("builds the page: CSP w/o network, design system, html, bridge, js", () => {
    const doc = viewSrcDoc(
      { html: "<p>Hi</p>", css: "p{color:red}", js: "var a = 1;" },
      "https://app.test",
    );
    expect(doc).toContain("default-src 'none'");
    expect(doc).toContain("img-src data: blob: https://app.test");
    expect(doc).not.toContain("connect-src");
    expect(doc).toContain(".evol-panel");
    expect(doc).toContain("<p>Hi</p>");
    expect(doc).toContain("window.evol");
    // - the bridge before the view's js
    expect(doc.indexOf("window.evol")).toBeLessThan(doc.indexOf("var a = 1;"));
  });

  it("gives the page the theme of the app (dark: no light flash)", () => {
    const doc = viewSrcDoc({}, "https://app.test", {
      theme: "dark",
      vars: { "--evo-text": "#eee", "--evo-bg": "#1b1b1b;}</style>", bad: "x" },
    });
    expect(doc).toContain('<html data-theme="dark">');
    expect(doc).toContain(":root{color-scheme:dark;--evo-text:#eee;");
    expect(doc).not.toContain("}</style>;");
    expect(doc).not.toContain("bad:");
    expect(viewSrcDoc({})).toContain(":root{color-scheme:light;}");
    expect(viewSrcDoc({})).toContain("root.style.colorScheme = t.theme");
  });

  it("keeps the code in its tags", () => {
    const doc = viewSrcDoc({
      css: "</style><script>x()</script>",
      js: "s = '</script><b>';",
    });
    expect(doc).not.toContain("</style><script>x()");
    expect(doc).toContain("s = '<\\/script><b>';");
  });

  it("sends the model w/o functions, and the records", () => {
    const model = {
      id: "todo",
      name: "task",
      namePlural: "tasks",
      titleField: "title",
      fields: [
        {
          id: "title",
          label: "Title",
          type: "text",
          fnValidate: () => "",
        },
      ],
      fieldsH: {},
    } as unknown as Model;
    const p = viewPayload(model, [{ id: 1, title: "Milk" }]);
    expect(p.record).toEqual({ id: 1, title: "Milk" });
    expect(p.model.fields[0]).toEqual({
      id: "title",
      label: "Title",
      type: "text",
      isArray: false,
      list: undefined,
    });
    expect(() => structuredClone(p)).not.toThrow();
  });

  it("knows the views w/ a Save button, and sends what the view can do", () => {
    expect(isDraftView({ saveMode: 2 })).toBe(true);
    expect(isDraftView({ saveMode: { id: 2 } })).toBe(true);
    expect(isDraftView({ saveMode: 1 })).toBe(false);
    expect(isDraftView({})).toBe(false);
    const model = { id: "m", name: "m", namePlural: "ms", fields: [] };
    const p = viewPayload(model as unknown as Model, [], {
      canEdit: true,
      mode: "draft",
      invalids: { title: "Required" },
    });
    expect(p).toMatchObject({
      canEdit: true,
      mode: "draft",
      invalids: { title: "Required" },
      record: null,
    });
    expect(viewPayload(model as unknown as Model, [])).toMatchObject({
      canEdit: false,
      mode: "now",
      invalids: null,
    });
  });

  it("has evol.update in the bridge", () => {
    expect(viewSrcDoc({})).toContain(
      'post("update", { req: req, id: id, values: values })',
    );
  });

  it("gets the kinds, the ids of a Handful view and the query of a Many view", () => {
    expect(viewKindOf({ kind: { id: 3 } })).toBe(3);
    expect(viewKindOf({})).toBe(1);
    expect(handfulIds("1,2,2,../a,3")).toEqual(["1", "2", "3"]);
    expect(handfulIds("1,2,3,4,5,6,7,8,9,10,11")).toHaveLength(10);
    const model = { fieldsH: { title: {}, priority: {} } } as unknown as Model;
    expect(
      viewQuerySearch(model, {
        search: "milk",
        priority: "in.1,2",
        page: 0,
        order: "title.desc,priority",
        nope: "x",
        __proto__: "y",
      }),
    ).toBe("?search=milk&priority=in.1%2C2&order=title.desc%2Cpriority");
    expect(viewQuerySearch(model, { order: "title; drop" })).toBe("");
    expect(viewQuerySearch(model, "x")).toBe("");
  });

  it("checks the messages and the record ids of the views", () => {
    expect(isViewMessage({ evol: 1, type: "ready" })).toBe(true);
    expect(isViewMessage({ type: "ready" })).toBe(false);
    expect(safeRecordId(12)).toBe("12");
    expect(safeRecordId("todo.title")).toBe("todo.title");
    expect(safeRecordId("../admin")).toBe(null);
    expect(safeRecordId({})).toBe(null);
  });
});
