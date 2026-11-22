import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "components/ui/Icon/Icon";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import { i18n_actions } from "i18n/i18n";
import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import DeleteRecordModal from "./DeleteRecordModal";
import JsonRecordModal from "./JsonRecordModal";
import { views, modelViewsAnalytics, type ViewInfo } from "utils/dicoViews";

export interface ViewsNavIconsProps {
  /** Model id */
  entity: string;
  /** Active view */
  view?: string | null;
  /** Record id */
  id?: string | null;
  // Extra parameters (url search)
  params?: string;
}

const ViewsNavIcons = ({
  id = null,
  view = null,
  entity,
  params = "",
}: ViewsNavIconsProps) => {
  const canWrite = useCan("editor");
  const isAdmin = useCan("admin");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showJson, setShowJson] = useState(false);
  let iconViews: ViewInfo[] = [];
  if (view === "overview" || view === "activity") {
    return null;
  }
  if (view === "edit" || view === "browse") {
    // - nothing for new records or roles w/o editing
    if (!id || id === "0" || !canWrite) {
      return null;
    }
    // - icon of the other view (Edit or Browse) and menu (Delete)
    const menu: ActionMenuItem[] = [
      {
        id: "json",
        label: i18n_actions.json,
        onClick: () => setShowJson(true),
      },
    ];
    if (!getModel(entity)?.readOnly) {
      menu.push({
        id: "delete",
        label: i18n_actions.delete1,
        danger: true,
        onClick: () => setConfirmDelete(true),
      });
    }
    return (
      <div className="title-icons record-actions">
        {view === "edit" && (
          <Link
            to={`../${entity}/browse/${id}${params}`}
            aria-label={views.browse.label}
            title={views.browse.label}
            className="browse"
          >
            <Icon name={views.browse.icon || "browse"} theme="light" />
          </Link>
        )}
        {view === "browse" && (
          <Link
            to={`../${entity}/edit/${id}${params}`}
            aria-label={views.edit.label}
            title={views.edit.label}
            className="edit"
          >
            <Icon name="edit" theme="light" />
          </Link>
        )}
        {menu.length > 0 && (
          <ActionMenu label={i18n_actions.moreActions} items={menu} />
        )}
        {showJson && (
          <JsonRecordModal
            entity={entity}
            id={id}
            onClose={() => setShowJson(false)}
          />
        )}
        {confirmDelete && (
          <DeleteRecordModal
            entity={entity}
            id={id}
            onClose={() => setConfirmDelete(false)}
          />
        )}
      </div>
    );
  } else if (view === "stats" || view === "charts" || view === "network") {
    const model = getModel(entity);
    iconViews = modelViewsAnalytics(model);
    // } else if (view === "list" || view === "cards") {
  } else {
    iconViews = [views.list, views.cards];
    // - mass update: admins, on models stored in tables
    if (isAdmin && !getModel(entity)?.dataSource) {
      iconViews.push(views.massupdate);
    }
  }

  // - views are shown as a toggle (segmented control)
  const isToggle = iconViews.length > 1;
  const urlFrag = (id ? "/" + id : "") + params;
  const iconLink = (ico: ViewInfo) => (
    <Link
      key={ico.id}
      to={`../${entity}/${ico.id}${urlFrag}`}
      aria-label={ico.label}
      className={view === ico.id ? "active" : ico.id}
      aria-current={view === ico.id ? "page" : undefined}
    >
      <Icon name={ico.icon || ico.id} tooltip={ico.label} theme="light" />
    </Link>
  );

  return (
    <div
      className={"title-icons" + (isToggle ? " view-toggle" : "")}
      role={isToggle ? "group" : undefined}
    >
      {iconViews?.map(iconLink)}
    </div>
  );
};

export default ViewsNavIcons;
