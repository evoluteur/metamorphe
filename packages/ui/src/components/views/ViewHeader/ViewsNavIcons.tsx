import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Icon from "components/ui/Icon/Icon";
import SplitButton from "components/ui/SplitButton/SplitButton";
import { getModel } from "utils/moMa";
import { capitalize } from "utils/format";
import { onClickNew } from "utils/newRecord";
import { useCan, useSession } from "utils/session";
import { viewKinds } from "utils/customViews";
import url from "utils/url";
import { useQueryClient } from "@tanstack/react-query";
import {
  downloadMany,
  fetchFromSource,
  getModelDef,
  getModelDefs,
} from "dao/dao";
import { downloadJson } from "utils/downloadJson";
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
import { useCustomViews } from "dao/queries";
import FieldDrawer from "components/views/one/shared/FieldDrawer/FieldDrawer";
import ManyFieldsDrawer from "./ManyFieldsDrawer";
import "components/views/many/shared/FiltersBar/FiltersBar.scss";
import {
  views,
  modelViewsAnalytics,
  modelViewsCalendar,
  type ViewInfo,
} from "utils/dicoViews";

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
  // - "New field" (side panel)
  const [newField, setNewField] = useState(false);
  // - "List and Cards fields" (side panel)
  const [manyFields, setManyFields] = useState(false);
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
  // - custom views of one record (model "view") the role can see
  const { role } = useSession();
  const customViews = useCustomViews(entity, viewKinds.one, role);
  // - custom views of many records (with the other views of the list)
  const customMany = useCustomViews(entity, viewKinds.many, role);
  // - views w/ the actions on the records of a list (New, Export, Designer):
  //   List, Cards and the custom views of many records
  const isRecordsView =
    view === "list" ||
    view === "cards" ||
    customMany.some((cv) => "v/" + cv.id === view);
  const { viewId } = useParams<{ viewId: string }>();
  const navigate = useNavigate();
  const { search } = useLocation();
  let iconViews: ViewInfo[] = [];
  // - ids of the views followed by a line in the menu of the views
  let sepAfter = new Set<string>();
  // - menu (⋮) next to the views toggle
  const viewsMenu: ActionMenuItem[] = [];
  if (view === "activity") {
    return null;
  }
  // - new record (+), first of the icons (List, Cards, custom views of many
  //   records, Browse and Edit)
  const newModel = getModel(entity);
  const newLabel = capitalize(
    i18n_actions.newEntity.replace("{0}", newModel?.name || ""),
  );
  const newButton =
    (isRecordsView || view === "browse" || view === "edit") &&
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

  if (view === "edit" || view === "browse" || view === "custom") {
    // - nothing for new records, or for roles w/o editing and custom views
    if (!id || id === "0" || (!canWrite && !customViews.length)) {
      return null;
    }
    // - icon of the other view (Edit or Browse) and menu (Delete)
    const menu: ActionMenuItem[] = [];
    // - custom views of the record (first in the menu)
    customViews.forEach((cv) =>
      menu.push({
        id: "cv-" + cv.id,
        label: cv.label || String(cv.id),
        group: "views",
        onClick: () => navigate(`../${entity}/v/${cv.id}/${id}`),
      }),
    );
    // - actions of the model (ex: "Add to playlist")
    addToMenus.forEach((m) => menu.push({ ...m, group: "picks" }));
    // - "handpick"
    if (handpick.item) {
      menu.push({ ...handpick.item, group: "picks" });
    }
    // - "Designer" (designers, not for the Designer models): a sub-menu w/
    //   "Edit layout" and "Edit field" (a sub-menu of the fields, in the
    //   order of the panels, a click edits its definition in a side panel)
    // - in a custom view: edit it (designers)
    if (canDesign && view === "custom" && viewId) {
      menu.push({
        id: "edit-view",
        label: i18n_actions.editView,
        group: "design",
        onClick: () => navigate(`../view/edit/${viewId}`),
      });
    }
    if (canDesign && view !== "custom" && !getModel(entity)?.dataSource) {
      const designItems: ActionMenuItem[] = [
        {
          id: "layout",
          label: i18n_actions.editLayout,
          onClick: () => navigate({ search: "?layout=1" }),
        },
      ];
      const m = getModel(entity);
      if (getModel("field") && m) {
        const inLayout = (m.layout || []).flatMap((g) => g.fields || []);
        const fids = [
          ...new Set([...inLayout, ...m.fields.map((f) => f.id)]),
        ].filter((fid) => m.fieldsH?.[fid]);
        designItems.push({
          id: "fields",
          label: i18n_actions.editField,
          items: [
            ...fids.map((fid) => ({
              id: "f-" + fid,
              label: m.fieldsH[fid].label,
              onClick: () => setEditFieldId(fid),
            })),
            // - below a line: a new field of the model
            {
              id: "new-field",
              label: i18n_actions.newField,
              separator: true,
              onClick: () => setNewField(true),
            },
          ],
        });
      }
      menu.push({
        id: "designer",
        group: "design",
        label: i18n_actions.designer,
        items: designItems,
      });
    }
    // - JSON of the record, just before Delete (a line above and below it)
    if (canWrite && view !== "custom") {
      menu.push({
        id: "json",
        label: i18n_actions.json,
        onClick: () => navigate({ search: "?json=1" }),
      });
    }
    if (canWrite && !getModel(entity)?.readOnly) {
      menu.push({
        id: "delete",
        label: i18n_actions.delete1,
        danger: true,
        onClick: () => setConfirmDelete(true),
      });
    }
    return (
      <div className="title-icons record-actions">
        {newButton}
        {(view === "edit" || view === "custom") && (
          <Link
            to={`../${entity}/browse/${id}${params}`}
            aria-label={views.browse.label}
            title={views.browse.label}
            className="browse"
          >
            <Icon name={views.browse.icon || "browse"} theme="light" />
          </Link>
        )}
        {(view === "browse" || view === "custom") && canWrite && (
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
        {newField && getModel(entity) && (
          <FieldDrawer
            model={getModel(entity)!}
            fid={null}
            isNew
            onClose={() => setNewField(false)}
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
  } else {
    // - views of many records in the split button: List, Cards, Overview,
    //   Dashboard (charts), Stats, Mass update (admins, on models stored in
    //   tables); they keep the filters and search
    const model = getModel(entity);
    // - groups in the menu (a line between them): List and Cards; Overview,
    //   Calendar, Graph, Dashboard, Stats; Mass update
    const others = [
      views.overview,
      ...modelViewsCalendar(model),
      ...modelViewsAnalytics(model),
    ];
    const custom: ViewInfo[] = customMany.map((cv) => ({
      id: "v/" + cv.id,
      label: cv.label || String(cv.id),
      icon: "browse",
    }));
    const mains = [views.list, views.cards, ...custom];
    iconViews = [...mains, ...others];
    sepAfter = new Set([
      mains[mains.length - 1].id,
      others[others.length - 1].id,
    ]);
    if (isAdmin && !model?.dataSource) {
      iconViews.push(views.massupdate);
    }
    // - refresh the records from the outside source (ex: GitHub repos)
    if (canWrite && model?.source?.fetch && view !== "massupdate") {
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
    if (isRecordsView) {
      const onExport = (format: "csv" | "json") => () => {
        const query = (url.parseQuery(search) || {}) as ManyQueryOptions;
        downloadMany(entity, query, format).catch((err: Error) =>
          toast.error(err.message),
        );
      };
      // - "Export": CSV and JSON data, then the model (admins) below a line
      const exportItems: ActionMenuItem[] = [
        {
          id: "export-csv",
          label: i18n_actions.csvData,
          onClick: onExport("csv"),
        },
        {
          id: "export-json",
          label: i18n_actions.jsonData,
          onClick: onExport("json"),
        },
      ];
      // - the model of the object (JSON, as stored on the server): admins
      if (isAdmin) {
        exportItems.push({
          id: "export-model",
          label: i18n_actions.appModel,
          separator: true,
          onClick: () => {
            getModelDef(entity)
              .then((def) => downloadJson(def, `${entity}-model.json`))
              .catch((err: Error) => toast.error(err.message));
          },
        });
      }
      viewsMenu.push({
        id: "export",
        label: i18n_actions.export,
        items: exportItems,
      });
      // - "Designer" (designers, not for the Designer models): the fields of
      //   the List and Cards (labels, shown or not) in a side panel; in a
      //   custom view: only edit the view
      const designItems: ActionMenuItem[] = [];
      if (canDesign && viewId) {
        designItems.push({
          id: "edit-view",
          label: i18n_actions.editView,
          onClick: () => navigate(`../view/edit/${viewId}`),
        });
      }
      if (canDesign && !viewId && model && !model.dataSource) {
        designItems.push({
          id: "many-fields",
          label: i18n_actions.manyFields,
          onClick: () => setManyFields(true),
        });
      }
      if (designItems.length) {
        viewsMenu.push({
          id: "designer",
          label: i18n_actions.designer,
          items: designItems,
        });
      }
    }
  }

  // - views are shown as a split button (the icon of the current view, a
  // - click goes to the next one, and a menu of the views)
  const isToggle = iconViews.length > 1;
  // - views of many records: the filters and search of the current view
  const urlFrag = (id ? "/" + id : "") + (params || (id ? "" : search));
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
  const viewsButton = isToggle ? (
    <SplitButton
      className="view-split"
      size="medium"
      options={iconViews.map((v) => ({
        id: v.id,
        label: v.label,
        icon: v.icon || v.id,
        separatorAfter: sepAfter.has(v.id),
      }))}
      value={view || iconViews[0].id}
      // - List and Cards: a click switches between them (the other views
      //   are in the menu)
      next={view === "list" ? "cards" : view === "cards" ? "list" : undefined}
      onSelect={(v) => navigate(`../${entity}/${v}${urlFrag}`)}
      label={i18n_actions.views}
    />
  ) : (
    iconViews.map(iconLink)
  );

  return (
    <div className="title-icons record-actions">
      {newButton}
      {viewsButton}
      {viewsMenu.length > 0 && (
        <ActionMenu label={i18n_actions.moreActions} items={viewsMenu} />
      )}
      {manyFields && getModel(entity) && (
        <ManyFieldsDrawer
          model={getModel(entity)!}
          onClose={() => setManyFields(false)}
        />
      )}
    </div>
  );
};

export default ViewsNavIcons;
