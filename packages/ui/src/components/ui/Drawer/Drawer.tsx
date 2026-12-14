// Floating panel on the right of the page, built on the native <dialog>
// element (top layer, focus trap, Escape key to close).
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { i18n_actions } from "i18n/i18n";
import Icon from "components/ui/Icon/Icon";

import "./Drawer.scss";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  children?: ReactNode;
  /** Width of the panel (default: 560px) */
  width?: number | string;
  /** Link at the top right (ex: the page of the record in the panel) */
  link?: { to: string; label: string } | null;
  /** As tall as its content (scrolls when taller than the window), not the
   *  full height of the window */
  fit?: boolean;
}

const Drawer = ({
  isOpen,
  onClose,
  title,
  children,
  width,
  link,
  fit = false,
}: DrawerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      // - showModal() focuses the first button (close); focus the field
      //   marked "data-autofocus" instead, if any
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // - click on the backdrop (the dialog itself) closes the panel
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={fit ? "evo-drawer fit" : "evo-drawer"}
      style={width ? { width } : undefined}
      aria-labelledby={title ? titleId : undefined}
      onClose={onClose}
      onClick={onClick}
    >
      {isOpen && (
        <div className="evo-drawer-content">
          <div className="evo-drawer-header">
            {title && (
              <span className="evo-drawer-title" id={titleId}>
                {title}
              </span>
            )}
            {link && (
              <Link
                className="evo-drawer-link"
                to={link.to}
                aria-label={link.label}
                title={link.label}
                onClick={onClose}
              >
                <Icon name="expand" theme="none" />
              </Link>
            )}
            <button
              type="button"
              className="evo-drawer-close"
              aria-label={i18n_actions.close}
              onClick={onClose}
            >
              ×
            </button>
          </div>
          <div className="evo-drawer-body">{children}</div>
        </div>
      )}
    </dialog>
  );
};

export default Drawer;
