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

// - computed on each call: models can change (loaded from the server, edited)
// - not the Designer models (objects, fields, world "designer"): the
// - Designer link opens them
// - not the models of the Admin and Dashboards sections, nor the system
// - objects (worlds "core" and "social")
export const getDemosMenu = (): DemoMenuItem[] =>
  modelsArray
    .filter(
      (m) =>
        !m.dataSource &&
        m.world !== adminWorld &&
        !isDashboardsModel(m) &&
        m.world !== designerWorld &&
        !isHiddenWorld(m.world),
    )
    .map(({ id, title: text, icon, defaultViewMany = "list", world }) => ({
      id,
      text,
      icon,
      defaultViewMany,
      world: world || "",
    }));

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
