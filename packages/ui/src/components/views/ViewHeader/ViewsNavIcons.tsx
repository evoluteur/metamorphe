import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Icon from "components/ui/Icon/Icon";
import { getModel } from "utils/moMa";
import { capitalize } from "utils/format";
import { onClickNew } from "utils/newRecord";
import { useCan } from "utils/session";
import url from "utils/url";
import { useQueryClient } from "@tanstack/react-query";
import { downloadMany, fetchFromSource, getModelDefs } from "dao/dao";
import { restToModel } from "dao/mapping";
import { setModels } from "utils/moMa";
import type { ManyQueryOptions } from "types/api";
import { i18n_actions } from "i18n/i18n";
import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import DeleteRecordModal from "./DeleteRecordModal";
import { useHandpickMenu } from "./useHandpickMenu";
import { useAddToMenus } from "./useAddToMenus";
import FieldDrawer from "components/views/one/shared/FieldDrawer/FieldDrawer";
import "components/views/many/shared/FiltersBar/FiltersBar.scss";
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
  const canDesign = useCan("designer");
  const [confirmDelete, setConfirmDelete] = useState(false);
  // - field whose definition is edited in a side panel ("Edit field")
  const [editFieldId, setEditFieldId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  // - "addTo" actions of the model (ex: "Add to playlist"), Browse and Edit
  const addToMenus = useAddToMenus(
    entity,
    id,
    canWrite && (view === "edit" || view === "browse"),
  );
  // - "Handpick" (Browse and Edit)
  const handpick = useHandpickMenu(
    entity,
    id,
    canWrite && (view === "edit" || view === "browse"),
  );
  const navigate = useNavigate();
  const { search } = useLocation();
  let iconViews: ViewInfo[] = [];
  // - menu (⋮) next to the views toggle
  const viewsMenu: ActionMenuItem[] = [];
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
        onClick: () => navigate({ search: "?json=1" }),
      },
    ];
    // - actions of the model (ex: "Add to playlist")
    addToMenus.forEach((m) => menu.push({ ...m, group: "picks" }));
    // - "handpick"
    if (handpick.item) {
      menu.push({ ...handpick.item, group: "picks" });
    }
    // - "Designer" (designers, not for the Designer models): a sub-menu w/
    //   "Edit layout" and "Edit field" (a sub-menu of the fields, in the
    //   order of the panels, a click edits its definition in a side panel)
    if (canDesign && !getModel(entity)?.dataSource) {
      const designItems: ActionMenuItem[] = [
        {
          id: "layout",
          label: i18n_actions.editLayout,
          onClick: () => navigate({ search: "?layout=1" }),
        },
      ];
      const m = getModel(entity);
      if (getModel("field") && m) {
        const inGroups = (m.groups || []).flatMap((g) => g.fields || []);
        const fids = [
          ...new Set([...inGroups, ...m.fields.map((f) => f.id)]),
        ].filter((fid) => m.fieldsH?.[fid]);
        designItems.push({
          id: "fields",
          label: i18n_actions.editField,
          items: fids.map((fid) => ({
            id: "f-" + fid,
            label: m.fieldsH[fid].label,
            onClick: () => setEditFieldId(fid),
          })),
        });
      }
      menu.push({
        id: "designer",
        group: "design",
        label: i18n_actions.designer,
        items: designItems,
      });
    }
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
        {handpick.dialog}
        {editFieldId && getModel(entity) && (
          <FieldDrawer
            model={getModel(entity)!}
            fid={editFieldId}
            onClose={() => setEditFieldId(null)}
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
  } else if (view === "stats" || view === "charts") {
    const model = getModel(entity);
    iconViews = modelViewsAnalytics(model);
  } else {
    // - List and Cards in the toggle, other views in the menu
    const model = getModel(entity);
    iconViews = [views.list, views.cards];
    if (!model?.noStats) {
      viewsMenu.push({
        id: views.stats.id,
        label: views.stats.label,
        onClick: () => navigate(`../${entity}/${views.stats.id}`),
      });
    }
    // - mass update: admins, on models stored in tables (keeps the filters)
    if (isAdmin && !model?.dataSource) {
      viewsMenu.push({
        id: views.massupdate.id,
        label: views.massupdate.label,
        onClick: () => navigate(`../${entity}/${views.massupdate.id}${params}`),
      });
    }
    // - refresh the records from the outside source (ex: GitHub repos)
    if (canWrite && model?.source?.fetch) {
      const src = model.source.label || i18n_actions.source;
      viewsMenu.push({
        id: "source-fetch",
        label: i18n_actions.fetchFrom.replace("{0}", src),
        onClick: () => {
          const tid = toast.info(i18n_actions.fetching.replace("{0}", src), {
            autoClose: false,
          });
          fetchFromSource(entity)
            .then(async (r) => {
              toast.dismiss(tid);
              toast.success(
                i18n_actions.fetched
                  .replace("{0}", String(r.added))
                  .replace("{1}", String(r.updated)),
              );
              // - new values of lists (ex: languages) are in the model
              setModels(((await getModelDefs()) || []).map(restToModel));
              queryClient.invalidateQueries({ queryKey: ["evol"] });
            })
            .catch((err: Error) => {
              toast.dismiss(tid);
              toast.error(err.message);
            });
        },
      });
    }
    // - exports: the records of the list (w/ its filters, search and sort)
    if (view === "list" || view === "cards") {
      const onExport = (format: "csv" | "json") => () => {
        const query = (url.parseQuery(search) || {}) as ManyQueryOptions;
        downloadMany(entity, query, format).catch((err: Error) =>
          toast.error(err.message),
        );
      };
      viewsMenu.push({
        id: "export",
        label: i18n_actions.export1,
        items: [
          {
            id: "export-csv",
            label: i18n_actions.exportCSV,
            onClick: onExport("csv"),
          },
          {
            id: "export-json",
            label: i18n_actions.exportJSON,
            onClick: onExport("json"),
          },
        ],
      });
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

  // - new record (+), left of the views toggle (List and Cards)
  const newModel = getModel(entity);
  const newLabel = capitalize(
    i18n_actions.newEntity.replace("{0}", newModel?.name || ""),
  );
  const newButton =
    (view === "list" || view === "cards") &&
    canWrite &&
    newModel &&
    !newModel.readOnly ? (
      <Link
        to={`../${entity}/edit/0`}
        className="new-record"
        aria-label={newLabel}
        title={newLabel}
        onClick={onClickNew(entity)}
      >
        <Icon name="add" theme="light" />
      </Link>
    ) : null;

  if (viewsMenu.length) {
    return (
      <div className="title-icons record-actions">
        {newButton}
        <div className="view-toggle" role="group">
          {iconViews.map(iconLink)}
        </div>
        <ActionMenu label={i18n_actions.moreActions} items={viewsMenu} />
      </div>
    );
  }

  const toggle = (
    <div
      className={"title-icons" + (isToggle ? " view-toggle" : "")}
      role={isToggle ? "group" : undefined}
    >
      {iconViews?.map(iconLink)}
    </div>
  );
  return newButton ? (
    <div className="title-icons record-actions">
      {newButton}
      <div
        className={isToggle ? "view-toggle" : undefined}
        role={isToggle ? "group" : undefined}
      >
        {iconViews?.map(iconLink)}
      </div>
    </div>
  ) : (
    toggle
  );
};

export default ViewsNavIcons;
