import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./Button";
import { XIcon } from "./icons";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function useFocusTrap(open: boolean, containerRef: React.RefObject<HTMLElement | null>, onClose: () => void) {
  const prevFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    prevFocused.current = document.activeElement as HTMLElement | null;
    const container = containerRef.current;
    if (!container) return;

    const focusables = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)];
    (focusables[0] ?? container).focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !container) return;
      const list = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (list.length === 0) {
        e.preventDefault();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      prevFocused.current?.focus();
    };
  }, [open, containerRef, onClose]);
}

export interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Dialog({ open, title, onClose, children, footer }: DialogProps) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(open, ref, onClose);

  if (!open) return null;

  return (
    <div
      className="rd-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        className="rd-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="rd-dialog__header">
          <h3 id={titleId} className="rd-dialog__title">
            {title}
          </h3>
          <IconButton aria-label="Close dialog" icon={<XIcon size={16} />} onClick={onClose} />
        </header>
        <div className="rd-dialog__body">{children}</div>
        {footer && <footer className="rd-dialog__footer">{footer}</footer>}
      </div>
    </div>
  );
}

export interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Drawer({ open, title, onClose, children, footer }: DrawerProps) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(open, ref, onClose);

  if (!open) return null;

  return (
    <div
      className="rd-backdrop rd-backdrop--drawer"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={ref}
        className="rd-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="rd-dialog__header">
          <h3 id={titleId} className="rd-dialog__title">
            {title}
          </h3>
          <IconButton aria-label="Close panel" icon={<XIcon size={16} />} onClick={onClose} />
        </header>
        <div className="rd-drawer__body">{children}</div>
        {footer && <footer className="rd-dialog__footer">{footer}</footer>}
      </aside>
    </div>
  );
}

export type ToastTone = "info" | "success" | "warning" | "danger";

export interface ToastProps {
  message: string;
  tone?: ToastTone;
  onDismiss?: () => void;
}

export function Toast({ message, tone = "info", onDismiss }: ToastProps) {
  return (
    <div className={`rd-toast rd-toast--${tone}`} role="status" aria-live="polite">
      <span className="rd-toast__msg">{message}</span>
      {onDismiss && (
        <IconButton
          aria-label="Dismiss notification"
          size="sm"
          icon={<XIcon size={16} />}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
