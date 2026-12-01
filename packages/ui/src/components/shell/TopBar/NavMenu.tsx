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

// - compass: a needle in a circle (go to an app, object or view)
const compassIcon = (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 10.9c-.61 0-1.1.49-1.1 1.1s.49 1.1 1.1 1.1c.61 0 1.1-.49 1.1-1.1s-.49-1.1-1.1-1.1zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2.19 12.19L6 18l3.81-8.19L18 6l-3.81 8.19z" />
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
      <ActionMenu label={i18n_nav.goTo} icon={compassIcon} items={items} />
    </div>
  );
};

export default NavMenu;
