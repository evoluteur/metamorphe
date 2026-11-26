import { modelsArray } from "utils/moMa";

export interface DocMenuItem {
  id: string;
  text: string;
  icon: string;
}

export const docMenus: DocMenuItem[] = [
  { id: "install", text: "Installation", icon: "doc/cog.svg" },
  { id: "config", text: "Configuration", icon: "doc/wrench.svg" },
  { id: "views", text: "Views", icon: "doc/object.svg" },
  {
    id: "metamodel",
    text: "Metamodel",
    icon: "doc/tag_pink.svg",
  },
  {
    id: "models",
    text: "Sample Models",
    icon: "doc/model.svg",
  },
];

export interface DemoMenuItem {
  id: string;
  text: string | undefined;
  icon: string | undefined;
  defaultViewMany: string;
  world: string;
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

// - computed on each call: models can change (loaded from the server, edited)
// - not the Designer models (objects, fields): the Designer link opens them
export const getDemosMenu = (): DemoMenuItem[] =>
  modelsArray
    .filter((m) => !m.dataSource && m.world !== adminWorld)
    .map(({ id, title: text, icon, defaultViewMany = "list", world }) => ({
      id,
      text,
      icon,
      defaultViewMany,
      world: world || "",
    }));

// - menu of the Designer: the models of the models (objects, fields)
// - Objects and Fields are not listed (hidden for now)
const hiddenInDesigner = new Set(["object", "field"]);
export const getDesignerMenu = (): DemoMenuItem[] =>
  modelsArray
    .filter((m) => !!m.dataSource && !hiddenInDesigner.has(m.id))
    .map(({ id, title: text, icon, defaultViewMany = "list", world }) => ({
      id,
      text,
      icon,
      defaultViewMany,
      world: world || "",
    }));

// - menu grouped by app (world), the apps in the order of their first model
// - (models are sorted by position), the models w/o a world last
export const getDemosMenuByWorld = (): DemoMenuGroup[] => {
  const groups: DemoMenuGroup[] = [];
  getDemosMenu().forEach((item) => {
    let g = groups.find((x) => x.world === item.world);
    if (!g) {
      g = { world: item.world, items: [] };
      groups.push(g);
    }
    g.items.push(item);
  });
  return [...groups.filter((g) => g.world), ...groups.filter((g) => !g.world)];
};
