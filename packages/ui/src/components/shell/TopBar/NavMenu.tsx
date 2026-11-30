// Sitemap icon (top right of the top bar) w/ a menu to go anywhere: the apps
// (worlds) -> their objects -> a row of their views (List, Cards, Graph,
// Dashboard, Stats, Mass update) and "+" (new record), then the Favorites,
// Selections and Handpicked of the object (-> their items)
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useNavigate } from "react-router-dom";
import { i18n_actions, i18n_nav } from "i18n/i18n";
import { getModel, useModelsVersion } from "utils/moMa";
import views, {
  modelViewsAnalytics,
  modelViewsCalendar,
} from "utils/dicoViews";
import { useCan } from "utils/session";
import { openNewRecord } from "utils/newRecord";
import { capitalize, evoPath } from "utils/format";
import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import { getDemosMenuByWorld } from "components/shell/SideBar/appMenus";
import { useNavFavorites } from "components/shell/SideBar/navFavorites";
import {
  useNavHandpicks,
  useNavSelections,
  type NavPick,
} from "components/shell/SideBar/navPicks";

// - sitemap: a box linked to 3 boxes (apps -> objects -> views)
const sitemapIcon = (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 2h6v6H9zM11.25 8h1.5v3.25h-1.5zM4 11.25h16v1.5H4zM4 12.75h1.5V15H4zM11.25 12.75h1.5V15h-1.5zM18.5 12.75H20V15h-1.5zM2 15h5.5v6H2zM9.25 15h5.5v6h-5.5zM16.5 15H22v6h-5.5z" />
  </svg>
);

export interface NavMenuProps {
  /** Favorites, selections and handpicks (ex: logged in) */
  withPicks: boolean;
}

// - (all of them: grouped by object in the menu)
const maxPicks = 500;

const NavMenu = ({ withPicks }: NavMenuProps) => {
  useModelsVersion(); // - re-render when the models change
  const navigate = useNavigate();
  const { favorites } = useNavFavorites(withPicks, maxPicks);
  const { picks: selections } = useNavSelections(withPicks, maxPicks);
  const { picks: handpicks } = useNavHandpicks(withPicks, maxPicks);
  const go = (to: string) => () => navigate(to);
  // - Mass update: admins; new records: editors
  const isAdmin = useCan("admin");
  const canWrite = useCan("editor");

  // - sub-menu of the picks of an object (none: no sub-menu)
  const picksItem = (
    id: string,
    label: string,
    picks: { id: string; title: string; url: string }[],
  ): ActionMenuItem[] =>
    withPicks && picks.length
      ? [
          {
            id,
            label,
            items: picks.map((p) => ({
              id: id + "-" + p.id,
              label: p.title,
              onClick: go(p.url),
            })),
          },
        ]
      : [];
  const ofObject = (picks: NavPick[], entity: string) =>
    picks
      .filter((p) => (p.object ?? p.entity) === entity)
      .map((p) => ({ id: p.id, title: p.title, url: p.url }));

  // - an object: a row of its views (List, Cards, Graph, Dashboard, Stats,
  // - Mass update), then its picks
  const objectItems = (id: string): ActionMenuItem[] => {
    const m = getModel(id);
    const vs = [
      views.list,
      views.cards,
      ...modelViewsCalendar(m),
      ...modelViewsAnalytics(m),
    ];
    if (isAdmin && m && !m.dataSource) vs.push(views.massupdate);
    // - circled "+" (new record, editors), on the right of the views
    const add =
      canWrite && m && !m.readOnly
        ? [
            {
              id: "new",
              label: capitalize(
                i18n_actions.newEntity.replace("{0}", m.name || ""),
              ),
              icon: "add",
              className: "evo-action-menu-icon-new",
              onClick: () => openNewRecord(id),
            },
          ]
        : [];
    return [
      {
        id: id + "-views",
        label: i18n_actions.views,
        icons: [
          ...vs.map((v) => ({
            id: v.id,
            label: v.label,
            icon: v.icon || v.id,
            onClick: go(`/${evoPath}/${id}/${v.id}`),
          })),
          ...add,
        ],
      },
      ...[
        ...picksItem(
          id + "-fav",
          i18n_nav.favorites,
          favorites
            .filter((f) => f.entity === id)
            .map((f) => ({
              id: f.id,
              title: f.title,
              url: `/${evoPath}/${f.entity}/browse/${f.recordId}`,
            })),
        ),
        ...picksItem(
          id + "-sel",
          i18n_nav.selections,
          ofObject(selections, id),
        ),
        ...picksItem(id + "-hp", i18n_nav.handpicked, ofObject(handpicks, id)),
      ].map((x, idx) => ({ ...x, separator: idx === 0 })),
    ];
  };

  // - apps -> objects -> views and picks
  const items: ActionMenuItem[] = getDemosMenuByWorld().map((g) => ({
    id: "w-" + (g.world || "-"),
    label: g.world ? capitalize(g.world) : i18n_nav.otherApps,
    items: g.items.map((m) => ({
      id: "o-" + m.id,
      label: m.text || capitalize(m.id),
      items: objectItems(m.id),
    })),
  }));
  if (!items.length) return null;

  return (
    <div className="evo-nav-menu">
      <ActionMenu label={i18n_nav.goTo} icon={sitemapIcon} items={items} />
    </div>
  );
};

export default NavMenu;
