import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import classnames from "classnames";
import Icon from "components/ui/Icon/Icon";
import ActionMenu from "components/ui/ActionMenu/ActionMenu";
import { onClickNew } from "utils/newRecord";
import {
  i18n_nav,
  i18n_chat,
  i18n_designer,
  i18n_import,
  i18n_users,
} from "i18n/i18n";
import { getModel, useModelsVersion } from "utils/moMa";
import { useCan, useSession } from "utils/session";
import {
  getDemosMenuByWorld,
  getDesignerMenu,
  // docMenus, // - documentation (hidden for now)
  type DemoMenuGroup,
  type DemoMenuItem,
  // type DocMenuItem,
} from "./appMenus";
import { evoPath, pixPath, capitalize } from "utils/format";
import { readEmptySections, writeEmptySections } from "./navSections";
import SectionDialog, { type SectionAction } from "./SectionDialog";

import demoSVG from "./svg/eye.svg";
// import docSVG from "./svg/book.svg";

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

const sLink = (
  label: string | undefined,
  url: string,
  icon: string,
  css?: string,
) => (
  <Link to={url} key={url}>
    <img className={css} src={icon} alt="" />
    <span>{label}</span>
  </Link>
);
const hDemos = sLink("My Apps", `/${evoPath}`, demoSVG);
// - documentation (hidden for now)
// const hDocs = sLink("Documentation", "/docs", docSVG);
const hDesigner = sLink(
  i18n_designer.title,
  "/designer",
  pixPath + "doc/model.svg",
  "e-icon",
);
const hImport = sLink(
  i18n_import.title,
  "/import",
  pixPath + "import.svg",
  "e-icon",
);
const hChat = sLink(
  i18n_chat.title,
  "/chat",
  pixPath + "comment.svg",
  "e-icon",
);
const hUsers = sLink(
  i18n_users.title,
  "/users",
  pixPath + "user.svg",
  "e-icon",
);
//#endregion

export interface SideBarProps {
  onClickToggle?: () => void;
}

const SideBar = ({ onClickToggle }: SideBarProps) => {
  // const { entity, view } = useParams(); // not  outside of evolutility routes
  const [entity /*, view*/] = useLocation().pathname.slice(1).split("/");
  useModelsVersion(); // - re-render when models change
  // - worlds (apps) collapsed in the menu
  const [closedWorlds, setClosedWorlds] = useState<string[]>([]);
  const toggleWorld = (world: string) =>
    setClosedWorlds((c) =>
      c.includes(world) ? c.filter((w) => w !== world) : [...c, world],
    );
  const canAdd = useCan("editor");
  const canDesign = useCan("admin");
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
  const designer = canDesign ? hDesigner : null;
  // - users: admins, when the server has logins
  const session = useSession();
  const users = canDesign && session.authEnabled ? hUsers : null;
  const menuLinkDemo = (menu: DemoMenuItem, closed = false) => (
    <li
      className={classnames({
        active: menu.id === entity,
        "world-closed": closed,
      })}
      key={menu.id}
    >
      {sLink(
        menu.text,
        `/${evoPath}/${menu.id}/${menu.defaultViewMany || "list"}`,
        pixPath + menu.icon,
        "e-icon",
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
  ) => [
    // - admins always see the headers (for the menu of the sections)
    (groups.length > 1 || canDesign) && (
      <li
        className={classnames("menu-world", { first: idx === 0 })}
        key={"world-" + group.world}
      >
        <button
          type="button"
          aria-expanded={!closedWorlds.includes(group.world)}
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
      menuLinkDemo(m, closedWorlds.includes(group.world)),
    ),
  ];

  // - documentation (hidden for now)
  // const menuLinkDoc = (menu: DocMenuItem) => (
  //   <li className={classnames({ active: menu.id === view })} key={menu.id}>
  //     <Link to={`/docs/${menu.id}`}>
  //       <img className="e-icon" src={pixPath + menu.icon} alt="" />
  //       <span>{menu.text}</span>
  //     </Link>
  //   </li>
  // );

  let title, links, menus;
  let allWorlds: string[] = [];
  if (!entity) {
    links = [hDemos, hChat, designer, users];
    // - documentation (hidden for now)
    // links = [hDemos, hDocs, designer, importCsv, users];
    // } else if (entity === "docs") {
    //   title = hDocs;
    //   menus = docMenus.map(menuLinkDoc);
    //   links = [hDemos, designer, importCsv, users];
  } else if (
    canDesign &&
    (entity === "designer" ||
      entity === "import" ||
      getModel(entity)?.dataSource)
  ) {
    // - Designer first (Models JSON, Import CSV), link to My Apps below it
    title = hDesigner;
    menus = [
      ...getDesignerMenu().map((m) => menuLinkDemo(m)),
      <li className={classnames({ active: entity === "import" })} key="import">
        {hImport}
      </li>,
    ];
    links = [hDemos, hChat, users];
  } else {
    title = hDemos;
    // - w/ the empty sections (admins), before the apps w/o a section
    const groups = getDemosMenuByWorld();
    if (canDesign) {
      const empty = emptySections
        .filter((w) => !groups.some((g) => g.world === w))
        .map((world) => ({ world, items: [] }));
      const iOther = groups.findIndex((g) => !g.world);
      groups.splice(iOther < 0 ? groups.length : iOther, 0, ...empty);
    }
    allWorlds = groups.map((g) => g.world);
    menus = groups.flatMap(menuGroup);
    links = [hChat, designer, users];
    // - documentation (hidden for now)
    // links =
    //   entity === "designer"
    //     ? [hDocs, importCsv, users]
    //     : [hDocs, designer, importCsv, users];
  }

  return (
    <nav className="evo-sidebar" role="navigation" data-testid="sidebar">
      <a className="skipNav" href="#afterNav">
        {i18n_nav.skip}
      </a>
      <span className="nav-toggle">
        <Icon name="chevron-down" theme="none" onClick={onClickToggle} />
      </span>
      {title && (
        <>
          <div className="sections-links">{title}</div>
          <ul>{menus}</ul>
          <br />
        </>
      )}
      <div className="sections-links">{links}</div>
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
