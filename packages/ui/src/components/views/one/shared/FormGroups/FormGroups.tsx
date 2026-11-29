// Evolutility-UI-React :: /views/one/shared/FormGroups/FormGroups.tsx

// Groups (panels) of fields of the Browse and Edit views.
// In "Edit layout" mode (url "?layout=1"), fields are shown on a grid of 12
// columns. They can be moved (drag and drop, also to another group) and
// resized (drag their right edge, by column), then the layout is saved in the
// model (admins) w/ widths in % (standard model).
// In "Edit fields" mode (url "?fields=1"), a click on a field opens its
// definition (record of the Designer model "field") in a side panel.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import {
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import classnames from "classnames";
import { useSaveLayout } from "dao/queries";
import { i18n_actions, i18n_fieldsMode, i18n_layout as i18n } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Drawer from "components/ui/Drawer/Drawer";
import Panel from "components/ui/Panel/Panel";
import One from "components/views/one/One";
import TabbedGroups from "../TabbedGroups/TabbedGroups";
import { isTab } from "utils/tabs";
import {
  layoutFromModel,
  addPanel,
  movePanel,
  setPanelWidth,
  panelsOf,
  removePanel,
  setPanelLabel,
  moveField,
  sameLayout,
  gridCols,
  setFieldCols,
  type LayoutDraft,
} from "utils/layout";
import { colsPercent, toCols } from "utils/width";
import type { Field, Model } from "types/model";

import "./FormGroups.scss";

export const layoutParam = "layout";
export const fieldsParam = "fields";

// - true when the view is in "Edit layout" mode
export const useLayoutMode = (): boolean => {
  const [searchParams] = useSearchParams();
  return searchParams.get(layoutParam) === "1";
};

// - true when the view is in "Edit fields" mode
export const useFieldsMode = (): boolean => {
  const [searchParams] = useSearchParams();
  return searchParams.get(fieldsParam) === "1";
};

// - true in "Edit layout" or "Edit fields" mode (no form buttons, comments)
export const useDesignMode = (): boolean => {
  const [searchParams] = useSearchParams();
  return (
    searchParams.get(layoutParam) === "1" ||
    searchParams.get(fieldsParam) === "1"
  );
};

export interface FormGroupsProps {
  model: Model;
  /** Field in the view (Browse: read only, Edit: input) */
  renderField: (f: Field) => ReactNode;
  /** Invalid fields (Edit): their tab is flagged, the first one shown */
  invalids?: Record<string, string> | null;
}

// - "Edit layout" and "Edit fields" modes: a tab is a heading (all the
// - panels are shown, fields can move to any of them)
const tabHeading = (label: string | undefined, idx: number) => (
  <div key={"tab" + idx} className="evo-tab-heading">
    {label}
  </div>
);

interface DropTarget {
  group: number;
  /** Before the field at this index (undefined: at the end) */
  index?: number;
}

const LayoutEditor = ({ model, renderField }: FormGroupsProps) => {
  const [, setSearchParams] = useSearchParams();
  const saveLayout = useSaveLayout();
  const initial = layoutFromModel(model);
  const [edited, setEdited] = useState<{
    source: Model;
    draft: LayoutDraft;
  } | null>(null);
  const draft = edited?.source === model ? edited.draft : initial;
  const setDraft = (d: LayoutDraft) => setEdited({ source: model, draft: d });
  // - drag and drop of the panels (by their handle)
  const [draggedPanel, setDraggedPanel] = useState<number | null>(null);
  const [panelTarget, setPanelTarget] = useState<number | null>(null);
  const onPanelDragStart = (e: DragEvent, idx: number) => {
    // - a field dragged (in the panel): the field moves, not the panel
    const t = e.target as HTMLElement;
    if (t.closest?.(".evo-layout-fld") || resizing.current) return;
    e.stopPropagation();
    e.dataTransfer?.setData("text/plain", "panel-" + idx);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      const pnl = (e.currentTarget as HTMLElement).closest(".evol-pnl");
      if (pnl) {
        const r = pnl.getBoundingClientRect();
        e.dataTransfer.setDragImage(pnl, e.clientX - r.left, e.clientY - r.top);
      }
    }
    setDraggedPanel(idx);
  };
  const onPanelDragEnd = () => {
    setDraggedPanel(null);
    setPanelTarget(null);
  };
  const onPanelDragOver = (e: DragEvent, idx: number) => {
    if (draggedPanel === null) return;
    e.preventDefault();
    e.stopPropagation();
    // - before or after the panel: by the side of the pointer (left/right
    //   for panels side by side, top/bottom for full width ones)
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const parentW = el.parentElement?.getBoundingClientRect().width || 0;
    const sideBySide = parentW > 0 && rect.width < parentW * 0.9;
    const after = sideBySide
      ? e.clientX > rect.left + rect.width / 2
      : e.clientY > rect.top + rect.height / 2;
    const target = after ? idx + 1 : idx;
    if (target !== panelTarget) setPanelTarget(target);
  };
  const onPanelDrop = (e: DragEvent) => {
    if (draggedPanel === null) return;
    e.preventDefault();
    e.stopPropagation();
    if (panelTarget !== null) {
      setDraft(movePanel(draft, draggedPanel, panelTarget));
    }
    onPanelDragEnd();
  };

  // - resize a panel (drag its right edge, by columns of the grid)
  const onPanelResizeStart = (
    e: ReactPointerEvent,
    idx: number,
    width: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const pnl = (e.currentTarget as HTMLElement).closest(".evol-pnl");
    const parentW = pnl?.parentElement?.getBoundingClientRect().width || 0;
    if (!parentW) return;
    const startX = e.clientX;
    const startCols = toCols(width);
    const colWidth = parentW / gridCols;
    resizing.current = true;
    const onMove = (ev: PointerEvent) => {
      const d = setPanelWidth(
        draft,
        idx,
        startCols + (ev.clientX - startX) / colWidth,
      );
      setDraft(d);
    };
    const onUp = () => {
      resizing.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const onPanelResizeKey = (e: KeyboardEvent, idx: number, width: number) => {
    const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (delta) {
      e.preventDefault();
      setDraft(setPanelWidth(draft, idx, toCols(width) + delta));
    }
  };

  // - title of a panel being edited (in place)
  const [editing, setEditing] = useState<{ idx: number; text: string } | null>(
    null,
  );
  const commitTitle = () => {
    if (!editing) return;
    if (editing.text.trim()) {
      setDraft(setPanelLabel(draft, editing.idx, editing.text));
    }
    setEditing(null);
  };
  const [dragged, setDragged] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const resizing = useRef(false);

  const exitMode = () =>
    setSearchParams(
      (sp) => {
        sp.delete(layoutParam);
        return sp;
      },
      { replace: true },
    );

  const onSave = () => {
    if (sameLayout(draft, initial)) {
      exitMode();
      return;
    }
    saveLayout.mutate(
      { model, draft },
      {
        onSuccess: () => {
          toast.success(i18n.saved);
          exitMode();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  // - drag and drop (move fields)
  const onDragStart = (e: DragEvent, fid: string) => {
    if (resizing.current) {
      e.preventDefault();
      return;
    }
    e.dataTransfer?.setData("text/plain", fid);
    if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
    setDragged(fid);
  };
  const onDragEnd = () => {
    setDragged(null);
    setDropTarget(null);
  };
  const onDragOverField = (e: DragEvent, group: number, index: number) => {
    if (!dragged) return;
    e.preventDefault();
    e.stopPropagation();
    // - before or after the field, depending on the side of the pointer
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const after = rect.width > 0 && e.clientX > rect.left + rect.width / 2;
    const target = { group, index: after ? index + 1 : index };
    if (
      target.group !== dropTarget?.group ||
      target.index !== dropTarget.index
    ) {
      setDropTarget(target);
    }
  };
  const onDragOverGroup = (e: DragEvent, group: number) => {
    if (!dragged) return;
    e.preventDefault();
    if (dropTarget?.group !== group || dropTarget.index !== undefined) {
      setDropTarget({ group });
    }
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    if (dragged && dropTarget) {
      setDraft(moveField(draft, dragged, dropTarget.group, dropTarget.index));
    }
    onDragEnd();
  };

  // - resize (drag the right edge of a field)
  const onResizeStart = (e: ReactPointerEvent, fid: string) => {
    e.preventDefault();
    e.stopPropagation();
    const fset = (e.currentTarget as HTMLElement).closest(".evol-fset");
    const fsetWidth = fset?.getBoundingClientRect().width || 0;
    if (!fsetWidth) return;
    const startX = e.clientX;
    const startCols = draft.cols[fid] ?? gridCols;
    const colWidth = fsetWidth / gridCols;
    resizing.current = true;
    const onMove = (ev: PointerEvent) =>
      setDraft(
        setFieldCols(draft, fid, startCols + (ev.clientX - startX) / colWidth),
      );
    const onUp = () => {
      resizing.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  // - keyboard: arrows left/right on the handle
  const onResizeKey = (e: KeyboardEvent, fid: string) => {
    const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (delta) {
      e.preventDefault();
      setDraft(setFieldCols(draft, fid, (draft.cols[fid] ?? gridCols) + delta));
    }
  };

  const fieldBox = (fid: string, group: number, index: number) => {
    const f = model.fieldsH?.[fid];
    if (!f) return null;
    const cols = draft.cols[fid] ?? gridCols;
    const isTarget = dropTarget?.group === group;
    return (
      <div
        key={fid}
        className={classnames("evo-layout-fld", {
          dragged: dragged === fid,
          "drop-before": isTarget && dropTarget?.index === index,
          "drop-after":
            isTarget &&
            dropTarget?.index === index + 1 &&
            index === draft.groups[group].length - 1,
        })}
        style={{ gridColumn: `span ${cols}` }}
        draggable
        onDragStart={(e) => onDragStart(e, fid)}
        onDragEnd={onDragEnd}
        onDragOver={(e) => onDragOverField(e, group, index)}
        onDrop={onDrop}
        data-testid={"layout-" + fid}
      >
        <div className="evo-layout-fld-content" aria-hidden="true">
          {renderField({ ...f, width: gridCols })}
        </div>
        <span className="evo-layout-width">
          {cols}/{gridCols}
        </span>
        <div
          className="evo-layout-resize"
          role="slider"
          tabIndex={0}
          aria-label={i18n.width.replace("{0}", f.label)}
          aria-valuemin={1}
          aria-valuemax={gridCols}
          aria-valuenow={cols}
          onPointerDown={(e) => onResizeStart(e, fid)}
          onKeyDown={(e) => onResizeKey(e, fid)}
        />
      </div>
    );
  };

  return (
    <>
      <div className="evo-layout-bar noprint" role="toolbar">
        <span>{i18n.help}</span>
        <Button type="default" label={i18n_actions.cancel} onClick={exitMode} />
        <Button
          type="primary"
          icon="save"
          label={i18n_actions.save}
          onClick={saveLayout.isPending ? null : onSave}
        />
      </div>
      {panelsOf(draft).map((p, gIdx) => {
        const g = p.src !== undefined ? model.groups?.[p.src] : undefined;
        if (g && isTab(g)) return tabHeading(g.label || g.title, gIdx);
        const isNew = p.src === undefined;
        const label = p.label ?? (g?.label || g?.title || "");
        const empty = !draft.groups[gIdx]?.length;
        const width = p.width ?? g?.width ?? gridCols;
        const wCols = toCols(width);
        return (
          <Panel
            key={isNew ? "new" + gIdx : g?.id || "g" + p.src}
            title={
              editing?.idx === gIdx ? (
                <input
                  type="text"
                  className="form-control evo-layout-pnl-name"
                  value={editing.text}
                  autoFocus
                  aria-label={i18n.panelName}
                  onChange={(e) =>
                    setEditing({ idx: gIdx, text: e.target.value })
                  }
                  onBlur={commitTitle}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitTitle();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      e.stopPropagation();
                      setEditing(null);
                    }
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="evo-layout-pnl-title"
                  title={i18n.renamePanel}
                  onClick={() => setEditing({ idx: gIdx, text: label })}
                >
                  {label || i18n.untitled}
                </button>
              )
            }
            header={g?.header}
            footer={g?.footer}
            width={width}
            overlay={
              <>
                <span className="evo-layout-pnl-width">
                  {wCols}/{gridCols}
                </span>
                <div
                  className="evo-layout-pnl-resize"
                  role="slider"
                  tabIndex={0}
                  aria-label={i18n.panelWidth.replace("{0}", label)}
                  aria-valuemin={1}
                  aria-valuemax={gridCols}
                  aria-valuenow={wCols}
                  onPointerDown={(e) => onPanelResizeStart(e, gIdx, width)}
                  onKeyDown={(e) => onPanelResizeKey(e, gIdx, width)}
                />
              </>
            }
            className={classnames("evo-layout-pnl", {
              "evo-layout-new": isNew,
              dragged: draggedPanel === gIdx,
              "drop-before": draggedPanel !== null && panelTarget === gIdx,
              "drop-after":
                draggedPanel !== null &&
                panelTarget === gIdx + 1 &&
                gIdx === draft.groups.length - 1,
            })}
            rootProps={{
              // - the whole panel can be dragged (not while its title is
              //   edited); fields in it are dragged on their own
              draggable: editing?.idx !== gIdx,
              onDragStart: (e) => onPanelDragStart(e, gIdx),
              onDragEnd: onPanelDragEnd,
              onDragOver: (e) => onPanelDragOver(e, gIdx),
              onDrop: onPanelDrop,
            }}
            actions={
              <>
                <span
                  className="evo-layout-pnl-btn evo-layout-pnl-grip"
                  title={i18n.movePanel}
                  aria-hidden="true"
                >
                  ⠿
                </span>
                {empty && (
                  <button
                    type="button"
                    className="evo-layout-pnl-btn"
                    title={i18n.removePanel}
                    aria-label={i18n.removePanel}
                    onClick={() => setDraft(removePanel(draft, gIdx))}
                  >
                    ×
                  </button>
                )}
                <button
                  type="button"
                  className="evo-layout-pnl-btn"
                  title={i18n.addPanel}
                  aria-label={i18n.addPanel}
                  onClick={() => {
                    setDraft(addPanel(draft, gIdx, i18n.newPanel));
                    // - name the new panel right away
                    setEditing({ idx: gIdx + 1, text: i18n.newPanel });
                    toast.info(i18n.panelAdded);
                  }}
                >
                  +
                </button>
              </>
            }
          >
            <div
              className={classnames("evol-fset evo-layout-fset", {
                "drop-end":
                  dropTarget?.group === gIdx && dropTarget.index === undefined,
                empty,
              })}
              onDragOver={(e) => onDragOverGroup(e, gIdx)}
              onDrop={onDrop}
              data-testid={"layout-group-" + gIdx}
            >
              {draft.groups[gIdx]?.map((fid, idx) => fieldBox(fid, gIdx, idx))}
              {empty && <div className="evo-layout-empty">{i18n.dropHere}</div>}
            </div>
          </Panel>
        );
      })}
    </>
  );
};

const FieldsEditor = ({ model, renderField }: FormGroupsProps) => {
  const [, setSearchParams] = useSearchParams();
  const [fid, setFid] = useState<string | null>(null);
  const f = fid ? model.fieldsH?.[fid] : undefined;

  const exitMode = () =>
    setSearchParams(
      (sp) => {
        sp.delete(fieldsParam);
        return sp;
      },
      { replace: true },
    );

  const fieldBox = (id: string) => {
    const fd = model.fieldsH?.[id];
    if (!fd) return null;
    const label = i18n_fieldsMode.editField.replace("{0}", fd.label);
    return (
      <div
        key={id}
        className={classnames("evo-layout-fld evo-fields-fld", {
          active: fid === id,
        })}
        style={{ width: colsPercent(fd.width) }}
        role="button"
        tabIndex={0}
        aria-label={label}
        title={label}
        onClick={() => setFid(id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFid(id);
          }
        }}
        data-testid={"fields-" + id}
      >
        <div className="evo-layout-fld-content" aria-hidden="true">
          {renderField({ ...fd, width: gridCols })}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="evo-layout-bar noprint" role="toolbar">
        <span>{i18n_fieldsMode.help}</span>
        <Button
          type="primary"
          label={i18n_fieldsMode.done}
          onClick={exitMode}
        />
      </div>
      {model.groups?.map((g, gIdx) =>
        isTab(g) ? (
          tabHeading(g.label || g.title, gIdx)
        ) : (
          <Panel
            key={g.id || "g" + gIdx}
            title={g.label || g.title || ""}
            header={g.header}
            footer={g.footer}
            width={g.width}
            className="evo-layout-pnl"
          >
            <div className="evol-fset">{g.fields.map(fieldBox)}</div>
          </Panel>
        ),
      )}
      <Drawer
        isOpen={!!f}
        onClose={() => setFid(null)}
        title={f ? i18n_fieldsMode.title.replace("{0}", f.label) : ""}
      >
        {f && (
          <One
            key={fid}
            entity="field"
            id={`${model.id}.${fid}`}
            view="edit"
            onSaved={() => setFid(null)}
            onCancel={() => setFid(null)}
          />
        )}
      </Drawer>
    </>
  );
};

const FormGroups = ({ model, renderField, invalids }: FormGroupsProps) => {
  const layoutMode = useLayoutMode();
  const fieldsMode = useFieldsMode();
  if (layoutMode && !model.dataSource) {
    return <LayoutEditor model={model} renderField={renderField} />;
  }
  if (fieldsMode && !model.dataSource) {
    return <FieldsEditor model={model} renderField={renderField} />;
  }
  const groups = model.groups || [];
  // - panels w/ invalid fields (their tab is flagged)
  const flagged = invalids
    ? groups
        .map((g, idx) => (g.fields?.some((fid) => invalids[fid]) ? idx : -1))
        .filter((idx) => idx > -1)
    : undefined;
  return (
    <TabbedGroups
      groups={groups}
      flagged={flagged}
      renderPanel={(g, idx) => (
        <Panel
          key={g.id || "g" + idx}
          title={g.label || g.title || ""}
          header={g.header}
          footer={g.footer}
          width={g.width}
        >
          <div className="evol-fset">
            {g.fields.map((fid) => {
              const f = model.fieldsH?.[fid];
              // - alone in its group: the whole width (ex: an image)
              return f
                ? renderField(
                    g.fields.length === 1 ? { ...f, width: gridCols } : f,
                  )
                : null;
            })}
          </div>
        </Panel>
      )}
    />
  );
};

export default FormGroups;
