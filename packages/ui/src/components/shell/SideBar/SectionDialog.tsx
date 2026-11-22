// Dialogs of the menu (⋮) of a section of the sidebar:
// add a section, rename it, delete it (its apps go to "Other").
import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { useMoveWorld } from "dao/queries";
import { i18n_actions, i18n_nav } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Modal from "components/ui/Modal/Modal";
import {
  addEmptySection,
  removeEmptySection,
  renameEmptySection,
} from "./navSections";

export type SectionAction = "add" | "rename" | "delete";

export interface SectionDialogProps {
  action: SectionAction;
  /** Section (world) the menu is on */
  world: string;
  /** Number of apps in the section */
  nbApps: number;
  /** All the sections (to refuse duplicates) */
  worlds: string[];
  /** Empty sections: changed here, not in the models */
  onEmptySections: (fn: (list: string[]) => string[]) => void;
  onClose: () => void;
}

const SectionDialog = ({
  action,
  world,
  nbApps,
  worlds,
  onEmptySections,
  onClose,
}: SectionDialogProps) => {
  const [name, setName] = useState(action === "rename" ? world : "");
  const moveWorld = useMoveWorld();
  const value = name.trim();

  const done = () => {
    toast.success(i18n_nav.sectionSaved);
    onClose();
  };

  const onOk = () => {
    if (moveWorld.isPending) return;
    if (action === "delete") {
      onEmptySections((list) => removeEmptySection(list, world));
      if (!nbApps) return done();
      return moveWorld.mutate(
        { from: world },
        { onSuccess: done, onError: (err) => toast.error(err.message) },
      );
    }
    if (!value) return;
    if (action === "rename" && value === world) return onClose();
    if (worlds.includes(value)) {
      return toast.error(i18n_nav.sectionExists.replace("{0}", value));
    }
    if (action === "add") {
      onEmptySections((list) => addEmptySection(list, value));
      return done();
    }
    // - rename: the empty section, or the world of its apps
    onEmptySections((list) => renameEmptySection(list, world, value));
    if (!nbApps) return done();
    moveWorld.mutate(
      { from: world, to: value },
      { onSuccess: done, onError: (err) => toast.error(err.message) },
    );
  };

  const titles: Record<SectionAction, string> = {
    add: i18n_nav.newSection,
    rename: i18n_nav.renameSection,
    delete: i18n_nav.deleteSection,
  };

  return createPortal(
    <Modal
      isOpen
      onClose={onClose}
      title={titles[action]}
      width={380}
      className="evo-section-dialog"
      footer={
        <>
          <Button label={i18n_actions.cancel} onClick={onClose} />
          <Button
            type="primary"
            label={moveWorld.isPending ? "..." : i18n_actions.ok}
            onClick={onOk}
          />
        </>
      }
    >
      {action === "delete" ? (
        i18n_nav.deleteSectionMsg
          .replace("{0}", world)
          .replace("{1}", String(nbApps))
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onOk();
          }}
        >
          <label>
            {i18n_nav.sectionName}
            <input
              className="form-control"
              autoFocus
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </form>
      )}
    </Modal>,
    document.body,
  );
};

export default SectionDialog;
