// Evolutility-UI-React :: /views/one/shared/FormGroups/FormGroups.tsx

// Groups (panels) of fields of the Browse and Edit views.
// In "Edit layout" mode (url "?layout=1"), fields can be moved (drag and
// drop, also to another group) and resized (drag their right edge), then the
// layout is saved in the model (admins).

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
import { i18n_actions, i18n_layout as i18n } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Panel from "components/ui/Panel/Panel";
import {
  layoutFromModel,
  moveField,
  sameLayout,
  setFieldWidth,
  type LayoutDraft,
} from "utils/layout";
import type { Field, Model } from "types/model";

import "./FormGroups.scss";

export const layoutParam = "layout";

// - true when the view is in "Edit layout" mode
export const useLayoutMode = (): boolean => {
  const [searchParams] = useSearchParams();
  return searchParams.get(layoutParam) === "1";
};

export interface FormGroupsProps {
  model: Model;
  /** Field in the view (Browse: read only, Edit: input) */
  renderField: (f: Field) => ReactNode;
}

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
    const startWidth = draft.widths[fid] ?? 100;
    resizing.current = true;
    const onMove = (ev: PointerEvent) =>
      setDraft(
        setFieldWidth(
          draft,
          fid,
          startWidth + ((ev.clientX - startX) / fsetWidth) * 100,
        ),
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
    const delta = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
    if (delta) {
      e.preventDefault();
      setDraft(setFieldWidth(draft, fid, (draft.widths[fid] ?? 100) + delta));
    }
  };

  const fieldBox = (fid: string, group: number, index: number) => {
    const f = model.fieldsH?.[fid];
    if (!f) return null;
    const width = draft.widths[fid] ?? 100;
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
        style={{ width: `${width}%` }}
        draggable
        onDragStart={(e) => onDragStart(e, fid)}
        onDragEnd={onDragEnd}
        onDragOver={(e) => onDragOverField(e, group, index)}
        onDrop={onDrop}
        data-testid={"layout-" + fid}
      >
        <div className="evo-layout-fld-content" aria-hidden="true">
          {renderField({ ...f, width: 100 })}
        </div>
        <span className="evo-layout-width">{width}%</span>
        <div
          className="evo-layout-resize"
          role="slider"
          tabIndex={0}
          aria-label={i18n.width.replace("{0}", f.label)}
          aria-valuemin={10}
          aria-valuemax={100}
          aria-valuenow={width}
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
      {model.groups?.map((g, gIdx) => (
        <Panel
          key={g.id || "g" + gIdx}
          title={g.label || g.title || ""}
          header={g.header}
          footer={g.footer}
          width={g.width}
          className="evo-layout-pnl"
        >
          <div
            className={classnames("evol-fset evo-layout-fset", {
              "drop-end":
                dropTarget?.group === gIdx && dropTarget.index === undefined,
            })}
            onDragOver={(e) => onDragOverGroup(e, gIdx)}
            onDrop={onDrop}
            data-testid={"layout-group-" + gIdx}
          >
            {draft.groups[gIdx]?.map((fid, idx) => fieldBox(fid, gIdx, idx))}
          </div>
        </Panel>
      ))}
    </>
  );
};

const FormGroups = ({ model, renderField }: FormGroupsProps) => {
  const layoutMode = useLayoutMode();
  if (layoutMode && !model.dataSource) {
    return <LayoutEditor model={model} renderField={renderField} />;
  }
  return (
    <>
      {model.groups?.map((g, idx) => (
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
              return f ? renderField(f) : null;
            })}
          </div>
        </Panel>
      ))}
    </>
  );
};

export default FormGroups;
