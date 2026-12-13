import { useState, type KeyboardEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import classnames from "classnames";
import Icon from "components/ui/Icon/Icon";
import ActionMenu from "components/ui/ActionMenu/ActionMenu";
import { onClickNew } from "utils/newRecord";
import {
  i18n_nav,
  i18n_appVisibility,
  i18n_visibility,
  i18n_designer,
  i18n_import,
  i18n_network,
  i18n_openapi,
  i18n_specs,
  i18n_mapTable,
  i18n_setup,
  i18n_users,
  i18n_graph,
} from "i18n/i18n";
import { visibilityIcons } from "components/views/one/shared/Visibility/Visibility";
import { useMany } from "dao/queries";
import { getModel, useModelsVersion } from "utils/moMa";
import { useCan, useSession } from "utils/session";
import {
  getDemosMenuByWorld,
  getDesignerMenu,
  getAdminMenu,
  adminWorld,
  designerWorld,
  getDashboardsMenu,
  isDashboardsModel,
  type DemoMenuGroup,
  type DemoMenuItem,
} from "./appMenus";
import { evoPath, pixPath, capitalize } from "utils/format";
import {
  readClosedSections,
  readEmptySections,
  writeClosedSections,
  writeEmptySections,
} from "./navSections";
import SectionDialog, { type SectionAction } from "./SectionDialog";
import { maxFavorites, useNavFavorites } from "./navFavorites";
import { sortedQuery, useNavHandpicks, useNavSelections } from "./navPicks";

// - favorites, selections and handpicks at the top of the menu of the apps:
// - off (they are in the sitemap menu of the top bar)
const withPicksInNav = false;

import demoSVG from "./svg/eye.svg";

import "./SideBar.scss";

// #region ------- Helpers ---------
// - links shown only if the role allows them (editor: add)
const ShortCuts = ({ entity, canAdd }: { entity: string; canAdd: boolean }) => (
  <div className="x-icons">
    {canAdd && (
      <Link
        to={`/${evoPath}/${entity}/edit/0`}
        aria-label="Add"
        onClick={onClickNew(entity)}
      >
        <Icon name="add2" size="small" theme="none" />
      </Link>
    )}
    <Link to={`/${evoPath}/${entity}/list`} aria-label="List">
      <Icon name="list" size="small" theme="none" />
    </Link>
  </div>
);

// - collapsed sidebar: the labels are hidden, so the link gets a tooltip
// - and an accessible name
const sLink = (
  label: string | undefined,
  url: string,
  icon: string,
  css?: string,
  opts: { active?: boolean; collapsed?: boolean; linkCss?: string } = {},
) => (
  <Link
    to={url}
    key={url}
    className={classnames(opts.linkCss, { active: opts.active })}
    aria-current={opts.active ? "page" : undefined}
    title={opts.collapsed ? label : undefined}
    aria-label={opts.collapsed ? label : undefined}
  >
    <img className={css} src={icon} alt="" />
    <span>{label}</span>
  </Link>
);
//#endregion

export interface SideBarProps {
  /** Sidebar collapsed (icons only) */
  collapsed?: boolean;
  onClickToggle?: () => void;
}

const SideBar = ({ collapsed = false, onClickToggle }: SideBarProps) => {
  // - url: /apps/{entity}/{view}, /designer, /import, /users...
  const location = useLocation();
  const [page, sub, , recordId] = location.pathname.slice(1).split("/");
  const entity = page === evoPath ? sub : undefined;
  useModelsVersion(); // - re-render when models change
  // - worlds (apps) collapsed in the menu, kept in the browser
  const [closedWorlds, setClosedWorlds] = useState(readClosedSections);
  const toggleWorld = (world: string) =>
    setClosedWorlds((c) => {
      const next = c.includes(world)
        ? c.filter((w) => w !== world)
        : [...c, world];
      writeClosedSections(next);
      return next;
    });
  const canAdd = useCan("editor");
  const canDesign = useCan("designer");
  const canAdmin = useCan("admin");
  // - sections (worlds) w/o apps yet ("Add Section"), kept in the browser
  const [emptySections, setEmptySections] = useState(readEmptySections);
  const changeEmptySections = (fn: (list: string[]) => string[]) =>
    setEmptySections((list) => {
      const next = fn(list);
      writeEmptySections(next);
      return next;
    });
  // - dialog of the menu (⋮) of a section
  const [sectionDialog, setSectionDialog] = useState<{
    action: SectionAction;
    world: string;
    nbApps: number;
  } | null>(null);
  // - filter of the apps (when there are many)
  const [filter, setFilter] = useState("");
  const session = useSession();
  // - Designer: its pages and the models of the models (dataSource)
  const inDesigner =
    canDesign &&
    (page === "designer" ||
      page === "import" ||
      page === "setup" ||
      !!(entity && getModel(entity)?.dataSource) ||
      (!!entity &&
        getModel(entity)?.world === designerWorld &&
        !isDashboardsModel(getModel(entity))));

  // - Admin: its pages (users...)
  const isAdminPage =
    page === "admin" ||
    page === "users" ||
    (!!entity && getModel(entity)?.world === adminWorld);
  const inAdmin = canAdmin && isAdminPage;

  // - Dashboards: its page and its models (dashboards, graphs), for everyone
  const inDashboards =
    page === "dashboards" || (!!entity && isDashboardsModel(getModel(entity)));
  const inApps = !isAdminPage && !inDesigner && !inDashboards;
  // - the dashboards (records), listed in the Dashboards section
  const { data: dashboardsData } = useMany(
    inDashboards && getModel("dashboard") ? "dashboard" : "",
    { order: "position.asc", pageSize: 100 },
  );
  // - favorites, selections and handpicks: in the sitemap menu of the top
  // - bar now (not here, the code is kept)
  const withPicks = inApps && withPicksInNav;
  const { favorites, total: nbFavorites } = useNavFavorites(withPicks);
  const { picks: selections, total: nbSelections } =
    useNavSelections(withPicks);
  // - page of the selections (list, browse, edit: model "selection")
  const canSelect = inApps && !!getModel("selection");
  // - page of the favorites (model "favorite"), shown even w/o any
  const canFavorite = inApps && !!getModel("favorite");
  const { picks: handpicks, total: nbHandpicks } = useNavHandpicks(withPicks);

  // - main links, always the same, at the top (active one highlighted)
  const mainLink = (
    label: string | undefined,
    url: string,
    icon: string,
    active: boolean,
    css?: string,
  ) => sLink(label, url, icon, css, { active, collapsed });
  const links = [
    mainLink(
      i18n_nav.myApps,
      `/${evoPath}`,
      demoSVG,
      page === evoPath && !inDesigner && !inDashboards && !isAdminPage,
    ),
    // - dashboards: everyone
    mainLink(
      i18n_nav.dashboards,
      "/dashboards",
      pixPath + "dashboard.svg",
      inDashboards,
      "e-icon",
    ),
    // - documentation (hidden for now)
    canDesign &&
      mainLink(
        i18n_designer.title,
        "/designer",
        pixPath + "doc/model.svg",
        inDesigner,
        "e-icon",
      ),
    // - admin (users...): admins, when the server has logins
    canAdmin &&
      session.authEnabled &&
      mainLink(
        i18n_nav.admin,
        "/admin",
        pixPath + "admin.svg",
        isAdminPage,
        "e-icon",
      ),
  ];

  const menuLinkDemo = (menu: DemoMenuItem, closed = false) => (
    <li
      className={classnames({
        active: menu.id === entity,
        "world-closed": closed,
        "menu-child": menu.child,
      })}
      key={menu.id}
    >
      {sLink(
        menu.text,
        `/${evoPath}/${menu.id}/${menu.defaultViewMany || "list"}`,
        pixPath + menu.icon,
        "e-icon",
        { active: menu.id === entity, collapsed },
      )}
      {/* - apps not shared w/ everyone: padlock (private) or people (team) */}
      {!collapsed && menu.visibility && menu.visibility !== "public" && (
        <span
          className={classnames("evo-app-visibility", menu.visibility)}
          title={i18n_appVisibility[menu.visibility + "Help"]}
          aria-label={i18n_visibility[menu.visibility]}
          role="img"
        >
          {visibilityIcons[menu.visibility]}
        </span>
      )}
      <ShortCuts entity={menu.id} canAdd={canAdd} />
    </li>
  );

  const openSection = (action: SectionAction, group: DemoMenuGroup) =>
    setSectionDialog({
      action,
      world: group.world,
      nbApps: group.items.length,
    });

  // - one group per app (world), w/ its name as header (if several apps)
  const menuGroup = (
    group: DemoMenuGroup,
    idx: number,
    groups: DemoMenuGroup[],
    filtered = false,
  ) => [
    // - admins always see the headers (for the menu of the sections)
    (groups.length > 1 || canDesign) && (
      <li
        className={classnames("menu-world", { first: idx === 0 })}
        key={"world-" + group.world}
      >
        <button
          type="button"
          aria-expanded={filtered || !closedWorlds.includes(group.world)}
          onClick={() => toggleWorld(group.world)}
        >
          <span>
            {group.world ? capitalize(group.world) : i18n_nav.otherApps}
          </span>
          <Icon name="chevron-down" theme="none" className="world-chevron" />
        </button>
        {canDesign && (
          <ActionMenu
            label={i18n_nav.sectionMenu}
            items={[
              {
                id: "add",
                label: i18n_nav.addSection,
                onClick: () => openSection("add", group),
              },
              {
                id: "rename",
                label: i18n_nav.rename,
                onClick: () => openSection("rename", group),
              },
              // - "Other" (apps w/o a section) can't be deleted
              ...(group.world
                ? [
                    {
                      id: "delete",
                      label: i18n_nav.delete,
                      danger: true,
                      onClick: () => openSection("delete", group),
                    },
                  ]
                : []),
            ]}
          />
        )}
      </li>
    ),
    ...group.items.map((m) =>
      menuLinkDemo(m, !filtered && closedWorlds.includes(group.world)),
    ),
  ];

  // - favorites, selections and handpicks of the user, first (each one
  // - collapsible like a section)
  const pickGroup = (opts: {
    key: string;
    title: string;
    items: {
      id: string;
      title: string;
      url: string;
      icon?: string;
      active: boolean;
    }[];
    defaultIcon: string;
    total: number;
    allLabel: string;
    allUrl: string;
    first: boolean;
    search: string;
    // - link to the page of all of them, even when few (or none)
    alwaysAll?: boolean;
  }) => {
    const { key, search } = opts;
    const list = search
      ? opts.items.filter((f) => f.title.toLowerCase().includes(search))
      : opts.items;
    if (!list.length && (search || !opts.alwaysAll)) return [];
    const closed = !search && closedWorlds.includes(key);
    return [
      <li
        className={classnames("menu-world", { first: opts.first })}
        key={"world-" + key}
      >
        <button
          type="button"
          aria-expanded={!closed}
          onClick={() => toggleWorld(key)}
        >
          <span>{opts.title}</span>
          <Icon name="chevron-down" theme="none" className="world-chevron" />
        </button>
      </li>,
      ...list.map((f) => (
        <li
          className={classnames("menu-favorite", {
            active: f.active,
            "world-closed": closed,
          })}
          key={key + "-" + f.id}
        >
          {sLink(
            f.title,
            f.url,
            pixPath + (f.icon || opts.defaultIcon),
            "e-icon",
            { active: f.active, collapsed },
          )}
        </li>
      )),
      // - link to all of them when there are more
      (opts.total > maxFavorites || opts.alwaysAll) && !search && (
        <li
          className={classnames("menu-favorite menu-more", {
            "world-closed": closed,
          })}
          key={key + "-all"}
        >
          <Link to={opts.allUrl}>{opts.allLabel}</Link>
        </li>
      ),
    ];
  };
  const picksGroups = (search: string) => {
    const favs = pickGroup({
      key: "*favorites",
      title: i18n_nav.favorites,
      items: favorites.map((f) => ({
        id: f.id,
        title: f.title,
        url: `/${evoPath}/${f.entity}/browse/${f.recordId}`,
        icon: f.icon,
        active: f.entity === entity && f.recordId === recordId,
      })),
      defaultIcon: "star.svg",
      total: nbFavorites,
      allLabel: i18n_nav.allFavorites,
      allUrl: `/${evoPath}/favorite/list`,
      first: true,
      search,
      alwaysAll: canFavorite,
    });
    const sels = pickGroup({
      key: "*selections",
      title: i18n_nav.selections,
      items: selections.map((s) => ({
        ...s,
        active:
          s.entity === entity &&
          !recordId &&
          s.query === sortedQuery(location.search),
      })),
      defaultIcon: "selection.svg",
      total: nbSelections,
      allLabel: i18n_nav.allSelections,
      allUrl: `/${evoPath}/selection/list`,
      first: !favs.length,
      search,
      alwaysAll: canSelect,
    });
    const picks = pickGroup({
      key: "*handpicks",
      title: i18n_nav.handpicked,
      items: handpicks.map((h) => ({
        ...h,
        active:
          h.entity === entity &&
          (h.recordId
            ? h.recordId === recordId
            : !recordId && h.query === sortedQuery(location.search)),
      })),
      defaultIcon: "handpick.svg",
      total: nbHandpicks,
      allLabel: i18n_nav.allHandpicked,
      allUrl: `/${evoPath}/handpick/list`,
      first: !favs.length && !sels.length,
      search,
    });
    return [...favs, ...sels, ...picks];
  };

  // - below the main links: the menu of the Designer, or the apps
  // - (none on the Users page)
  let menus;
  let allWorlds: string[] = [];
  if (inDashboards) {
    // - the models of the Dashboards section (dashboards), and the page
    // - "Graph" (pick an object and a field, see the graph)
    const onGraph = page === "dashboards" && sub === "graph";
    menus = [
      // - the page "Graph" first, then the models (dashboards, graphs)
      <li className={classnames({ active: onGraph })} key="graph">
        {sLink(
          i18n_graph.title,
          "/dashboards/graph",
          pixPath + "dashboard.svg",
          "e-icon",
          { active: onGraph, collapsed },
        )}
      </li>,
      ...getDashboardsMenu().map((m) => menuLinkDemo(m)),
      // - then each dashboard (its graphs)
      ...(dashboardsData?.rows || []).map((d, idx) => {
        const active = page === "dashboards" && sub === String(d.id);
        return (
          <li
            className={classnames({ active, "evo-nav-gap": idx === 0 })}
            key={"dashboard-" + d.id}
          >
            {sLink(
              String(d.name ?? d.id),
              `/dashboards/${d.id}`,
              pixPath + "dashboard.svg",
              "e-icon",
              { active, collapsed },
            )}
          </li>
        );
      }),
    ];
  } else if (inAdmin) {
    // - the pages of the Admin section
    menus = [
      <li className={classnames({ active: page === "users" })} key="users">
        {sLink(i18n_users.title, "/users", pixPath + "user.svg", "e-icon", {
          active: page === "users",
          collapsed,
        })}
      </li>,
      // - its models (ex: groups of users)
      ...getAdminMenu().map((m) => menuLinkDemo(m)),
      // - graph of the objects and of their links
      <li
        className={classnames({
          active: page === "admin" && sub === "network",
        })}
        key="network"
      >
        {sLink(
          i18n_network.page,
          "/admin/network",
          pixPath + "network.svg",
          "e-icon",
          { active: page === "admin" && sub === "network", collapsed },
        )}
      </li>,
      // - documentation of the models and of the API
      <li
        className={classnames({
          active: page === "admin" && sub === "specs",
        })}
        key="specs"
      >
        {sLink(
          i18n_specs.title,
          "/admin/specs",
          pixPath + "specs.svg",
          "e-icon",
          { active: page === "admin" && sub === "specs", collapsed },
        )}
      </li>,
      <li
        className={classnames({
          active: page === "admin" && sub === "openapi",
        })}
        key="openapi"
      >
        {sLink(
          i18n_openapi.title,
          "/admin/openapi",
          pixPath + "openapi.svg",
          "e-icon",
          { active: page === "admin" && sub === "openapi", collapsed },
        )}
      </li>,
    ];
  } else if (isAdminPage) {
    menus = null;
  } else if (inDesigner) {
    menus = [
      <li className={classnames({ active: page === "setup" })} key="setup">
        {sLink(i18n_setup.title, "/setup", pixPath + "template.svg", "e-icon", {
          active: page === "setup",
          collapsed,
        })}
      </li>,
      ...getDesignerMenu().map((m) => menuLinkDemo(m)),
      <li
        className={classnames("evo-nav-gap", {
          active: page === "import" && !sub,
        })}
        key="import"
      >
        {sLink(i18n_import.title, "/import", pixPath + "import.svg", "e-icon", {
          active: page === "import" && !sub,
          collapsed,
        })}
      </li>,
      <li
        className={classnames({ active: page === "import" && sub === "sheet" })}
        key="import-sheet"
      >
        {sLink(
          i18n_import.sheetTitle,
          "/import/sheet",
          pixPath + "sheet.svg",
          "e-icon",
          { active: page === "import" && sub === "sheet", collapsed },
        )}
      </li>,
      <li
        className={classnames({
          active: page === "designer" && sub === "map-table",
        })}
        key="map-table"
      >
        {sLink(
          i18n_mapTable.title,
          "/designer/map-table",
          pixPath + "db-table.svg",
          "e-icon",
          { active: page === "designer" && sub === "map-table", collapsed },
        )}
      </li>,
    ];
  } else {
    // - w/ the empty sections (admins), before the apps w/o a section
    const groups = getDemosMenuByWorld({ current: entity });
    if (canDesign) {
      const empty = emptySections
        .filter((w) => !groups.some((g) => g.world === w))
        .map((world) => ({ world, items: [] }));
      const iOther = groups.findIndex((g) => !g.world);
      groups.splice(iOther < 0 ? groups.length : iOther, 0, ...empty);
    }
    allWorlds = groups.map((g) => g.world);
    // - filtered: the matching apps, w/ all sections open
    const search = filter.trim().toLowerCase();
    const shown = search
      ? groups
          .map((g) => ({
            ...g,
            items: g.items.filter((m) =>
              (m.text || m.id).toLowerCase().includes(search),
            ),
          }))
          .filter((g) => g.items.length)
      : groups;
    const favs = withPicksInNav ? picksGroups(search) : [];
    menus = [
      ...favs,
      ...shown.flatMap((g, idx, list) =>
        menuGroup(g, favs.length ? idx + 1 : idx, list, !!search),
      ),
    ];
    if (search && !menus.length) {
      menus = [
        <li className="menu-empty" key="empty">
          {i18n_nav.noMatch}
        </li>,
      ];
    }
  }
  const nbApps = inApps
    ? getDemosMenuByWorld().reduce((n, g) => n + g.items.length, 0)
    : 0;
  const showFilter = inApps && !collapsed && nbApps > 8;
  const onFilterKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") setFilter("");
  };

  return (
    <nav className="evo-sidebar" role="navigation" data-testid="sidebar">
      <a className="skipNav" href="#afterNav">
        {i18n_nav.skip}
      </a>
      <button
        type="button"
        className="nav-toggle"
        aria-label={collapsed ? i18n_nav.expandNav : i18n_nav.collapseNav}
        title={collapsed ? i18n_nav.expandNav : i18n_nav.collapseNav}
        aria-expanded={!collapsed}
        onClick={onClickToggle}
      >
        <Icon name="chevron-down" theme="none" />
      </button>
      <div className="sections-links">{links}</div>
      {showFilter && (
        <div className="nav-filter">
          <input
            type="search"
            value={filter}
            placeholder={i18n_nav.filterApps}
            aria-label={i18n_nav.filterApps}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={onFilterKey}
          />
        </div>
      )}
      {menus && <ul>{menus}</ul>}
      <div id="afterNav" />
      {sectionDialog && (
        <SectionDialog
          {...sectionDialog}
          worlds={allWorlds}
          onEmptySections={changeEmptySections}
          onClose={() => setSectionDialog(null)}
        />
      )}
    </nav>
  );
};

export default SideBar;
