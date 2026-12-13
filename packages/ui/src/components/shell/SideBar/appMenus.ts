import { models, modelsArray } from "utils/moMa";
import type { Model, Visibility } from "types/model";

export interface DemoMenuItem {
  id: string;
  text: string | undefined;
  icon: string | undefined;
  defaultViewMany: string;
  world: string;
  /** Second-class object (shown below its parent) */
  child?: boolean;
  /** Who can see the app (when the server sends it) */
  visibility?: Visibility;
}

export interface DemoMenuGroup {
  world: string; // - "" for the models w/o a world
  items: DemoMenuItem[];
}

// - models of the Admin section (ex: groups of users), not in the apps
export const adminWorld = "admin";
// - the members of the groups are in the groups (collection)
const hiddenInAdmin = new Set(["user_group_member"]);
export const getAdminMenu = (): DemoMenuItem[] =>
  modelsArray
    .filter((m) => m.world === adminWorld && !hiddenInAdmin.has(m.id))
    .map(({ id, title: text, icon, defaultViewMany = "list", world }) => ({
      id,
      text,
      icon,
      defaultViewMany,
      world: world || "",
    }));

// - models of the Dashboards section (dashboards and their graphs, and the
// - models of the world "dashboards"), for everyone, not in My Apps nor in
// - the Designer (whatever their world)
export const dashboardsWorld = "dashboards";
const dashboardsModels = ["dashboard", "dashboard_graph"];
export const isDashboardsModel = (m: { id: string; world?: string } | null) =>
  !!m && (dashboardsModels.includes(m.id) || m.world === dashboardsWorld);
// - names in the menu (not "Graph": the page "Graph" makes one)
const dashboardsLabels: Record<string, string> = {
  dashboard: "Dashboards",
  dashboard_graph: "Dashboard graphs",
};
export const getDashboardsMenu = (): DemoMenuItem[] =>
  modelsArray
    .filter(isDashboardsModel)
    // - dashboards first, then their graphs, then the others
    .sort(
      (a, b) =>
        (dashboardsModels.indexOf(a.id) + 1 || 99) -
        (dashboardsModels.indexOf(b.id) + 1 || 99),
    )
    .map(({ id, title, icon, defaultViewMany = "list", world }) => ({
      id,
      text: dashboardsLabels[id] || title,
      icon,
      defaultViewMany,
      world: world || "",
    }));

// - models of the world "designer": in the menu of the Designer (admins),
// - not in My Apps
export const designerWorld = "designer";

// - worlds of the system objects (favorites, selections, handpicks, tags,
// - comments...): not shown as apps anywhere (menus, Graph, network, specs)
export const hiddenWorlds = ["core", "social"];
export const isHiddenWorld = (world: string | null | undefined) =>
  !!world && hiddenWorlds.includes(world);

// - a third object links both objects: a lov field to each one (ex:
//   "workout_set" to "workout" and "exercise")
const linksBoth = (link: Model, a: string, b: string) =>
  link.id !== a &&
  link.id !== b &&
  [a, b].every((id) => link.fields.some((f) => f.object === id));

// - object a second-class object belongs to, null for first-class objects:
//   the object of its "parent" field, or the object "parent" when it has a
//   lov field linking to this one (ex: "movie" for "actor"), or when a third
//   object links them (ex: "workout" for "exercise", w/ "workout_set")
export const parentObject = (m: Model | undefined): string | null => {
  if (!m?.parent) return null;
  const f = m.fields.find((x) => x.id === m.parent);
  if (f) return f.object || null;
  const p = models[m.parent];
  if (!p || p.id === m.id) return null;
  return p.fields.some((x) => x.object === m.id) ||
    modelsArray.some((o) => linksBoth(o, p.id, m.id))
    ? p.id
    : null;
};

// - second-class objects of an object: its children, then theirs (in the
// - order of the models)
export const childObjects = (id: string, depth = 0): Model[] =>
  depth > 10
    ? []
    : modelsArray
        .filter((m) => parentObject(m) === id)
        .flatMap((m) => [m, ...childObjects(m.id, depth + 1)]);

export interface DemosMenuOptions {
  /** Object of the page: its children (and its siblings, if it is a child
   *  itself) are shown below their parent */
  current?: string;
  /** All the objects, also the second-class ones (ex: OpenAPI page) */
  all?: boolean;
}

// - second-class objects shown in the menu: the children of the current
// - object and of its ancestors (so its siblings too)
const shownChildren = (current?: string): Set<string> => {
  const family = new Set<string>();
  let id: string | null | undefined = current;
  // - the current object and its ancestors (max 10 levels: no loops)
  for (let i = 0; id && i < 10 && !family.has(id); i++) {
    family.add(id);
    id = parentObject(modelsArray.find((m) => m.id === id));
  }
  return new Set(
    modelsArray
      .filter((m) => family.has(parentObject(m) || ""))
      .map((m) => m.id),
  );
};

// - computed on each call: models can change (loaded from the server, edited)
// - not the Designer models (objects, fields, world "designer"): the
// - Designer link opens them
// - not the models of the Admin and Dashboards sections, nor the system
// - objects (worlds "core" and "social")
// - second-class objects ("parent"): only w/ their parent or a sibling is
// - the current object, right below their parent
export const getDemosMenu = (opts: DemosMenuOptions = {}): DemoMenuItem[] => {
  const children = opts.all ? null : shownChildren(opts.current);
  const items = modelsArray
    .filter(
      (m) =>
        !m.dataSource &&
        // - (a parent that can't be found: in the menus, as first-class)
        (!parentObject(m) || !children || children.has(m.id)) &&
        m.world !== adminWorld &&
        !isDashboardsModel(m) &&
        m.world !== designerWorld &&
        !isHiddenWorld(m.world),
    )
    .map((m): DemoMenuItem => ({
      id: m.id,
      text: m.title,
      icon: m.icon,
      defaultViewMany: m.defaultViewMany || "list",
      world: m.world || "",
      child: !!parentObject(m),
      ...(m._visibility ? { visibility: m._visibility } : {}),
    }));
  if (opts.all) return items;
  // - children right below their parent (in its section)
  const parentOf = (x: DemoMenuItem) =>
    x.child ? parentObject(modelsArray.find((m) => m.id === x.id)) : null;
  const top = items.filter((x) => {
    const p = parentOf(x);
    return !p || !items.some((y) => y.id === p);
  });
  const out: DemoMenuItem[] = [];
  const add = (x: DemoMenuItem, depth: number) => {
    out.push(x);
    if (depth > 10) return;
    items
      .filter((c) => parentOf(c) === x.id)
      .forEach((c) => add({ ...c, world: x.world }, depth + 1));
  };
  top.forEach((x) => add(x, 0));
  return out;
};

// - menu of the Designer: the models of the models (objects, fields), and
// - the models of the world "designer"
// - Objects and Fields are not listed (hidden for now)
const hiddenInDesigner = new Set(["object", "field"]);
export const getDesignerMenu = (): DemoMenuItem[] =>
  modelsArray
    .filter(
      (m) =>
        (!!m.dataSource || m.world === designerWorld) &&
        !isDashboardsModel(m) &&
        !hiddenInDesigner.has(m.id),
    )
    .map(({ id, title: text, icon, defaultViewMany = "list", world }) => ({
      id,
      text,
      icon,
      defaultViewMany,
      world: world || "",
    }));

// - menu grouped by app (world), the apps in the order of their first model
// - (models are sorted by position), the models w/o a world last
export const getDemosMenuByWorld = (
  opts: DemosMenuOptions = {},
): DemoMenuGroup[] => {
  const groups: DemoMenuGroup[] = [];
  getDemosMenu(opts).forEach((item) => {
    let g = groups.find((x) => x.world === item.world);
    if (!g) {
      g = { world: item.world, items: [] };
      groups.push(g);
    }
    g.items.push(item);
  });
  return [...groups.filter((g) => g.world), ...groups.filter((g) => !g.world)];
};
