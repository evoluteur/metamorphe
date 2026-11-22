import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import classnames from "classnames";
import Icon from "components/ui/Icon/Icon";
import { onClickNew } from "utils/newRecord";
import { i18n_nav, i18n_designer, i18n_import, i18n_users } from "i18n/i18n";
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
  const [demosOpen, setDemosOpen] = useState(false);
  const canAdd = useCan("editor");
  const canDesign = useCan("admin");
  const designer = canDesign ? hDesigner : null;
  // - users: admins, when the server has logins
  const session = useSession();
  const users = canDesign && session.authEnabled ? hUsers : null;
  const menuLinkDemo = (menu: DemoMenuItem) => (
    <li className={classnames({ active: menu.id === entity })} key={menu.id}>
      {sLink(
        menu.text,
        `/${evoPath}/${menu.id}/${menu.defaultViewMany || "list"}`,
        pixPath + menu.icon,
        "e-icon",
      )}
      <ShortCuts entity={menu.id} canAdd={canAdd} />
    </li>
  );

  // - one group per app (world), w/ its name as header (if several apps)
  const menuGroup = (
    group: DemoMenuGroup,
    idx: number,
    groups: DemoMenuGroup[],
  ) => [
    groups.length > 1 && (
      <li
        className={classnames("menu-world", { first: idx === 0 })}
        key={"world-" + group.world}
        aria-hidden="true"
      >
        <span>
          {group.world ? capitalize(group.world) : i18n_nav.otherApps}
        </span>
      </li>
    ),
    ...group.items.map(menuLinkDemo),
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

  let title, links, menus, demosSection;
  if (!entity) {
    links = [hDemos, designer, users];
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
    // - Designer first (objects, fields, Import CSV), Demos collapsed below it
    title = hDesigner;
    menus = [
      ...getDesignerMenu().map(menuLinkDemo),
      <li className={classnames({ active: entity === "import" })} key="import">
        {hImport}
      </li>,
    ];
    demosSection = (
      <>
        <div className="sections-links sections-collapsible">
          <a
            href="#demos"
            role="button"
            aria-expanded={demosOpen}
            onClick={(evt) => {
              evt.preventDefault();
              setDemosOpen(!demosOpen);
            }}
          >
            <img src={demoSVG} alt="" />
            <span>My Apps</span>
            <Icon name="chevron-down" theme="none" className="demos-chevron" />
          </a>
        </div>
        {demosOpen && <ul>{getDemosMenuByWorld().flatMap(menuGroup)}</ul>}
      </>
    );
    links = [users];
  } else {
    title = hDemos;
    menus = getDemosMenuByWorld().flatMap(menuGroup);
    links = [designer, users];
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
      {demosSection}
      <div className="sections-links">{links}</div>
      <div id="afterNav" />
    </nav>
  );
};

export default SideBar;
