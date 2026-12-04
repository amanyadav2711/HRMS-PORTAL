import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'motion/react';
import { ChevronDown, X } from 'lucide-react';
import { Button } from './Primitives';

export function Modal({ open, onClose, title, children, className = '' }) {
  const dialog = useRef(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  const reduced = useReducedMotion();
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const element = dialog.current;
    if (!open) return;
    const previous = document.activeElement;
    element.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, [open]);
  const containTab = (event) => {
    if (event.key !== 'Tab') return;
    const controls = [
      ...dialog.current.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
      ),
    ].filter((element) => element.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };
  return (
    <dialog
      ref={dialog}
      className={`dialog ${className}`}
      aria-labelledby={titleId}
      onKeyDown={containTab}
      onCancel={(event) => {
        event.preventDefault();
        closeRef.current();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      {open && (
        <Motion.div
          className="dialog-panel"
          initial={{ opacity: 0, y: reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
        >
          <div className="dialog-header">
            <h2 id={titleId}>{title}</h2>
            <Button variant="ghost" aria-label="Close dialog" onClick={onClose}>
              <X size={20} />
            </Button>
          </div>
          {children}
        </Motion.div>
      )}
    </dialog>
  );
}
export function Drawer(props) {
  return <Modal {...props} className={`drawer ${props.className || ''}`} />;
}
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  busy = false,
}) {
  return (
    <Modal open={open} onClose={busy ? () => {} : onClose} title={title}>
      <p className="dialog-copy">{description}</p>
      <div className="dialog-actions">
        <Button variant="secondary" onClick={onClose} disabled={busy} autoFocus>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} busy={busy}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
export function Tooltip({ label, children }) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <span
      className="tooltip-wrap"
      onMouseEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setDismissed(true);
      }}
    >
      {cloneElement(children, { 'aria-describedby': id })}
      <span
        role="tooltip"
        id={id}
        className="tooltip-bubble"
        style={dismissed ? { display: 'none' } : undefined}
      >
        {label}
      </span>
    </span>
  );
}
// Disclosure-style action list: native buttons retain familiar Tab navigation.
export function Dropdown({ label, items }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const container = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onPointer = (event) => {
      if (!container.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div
      ref={container}
      className="dropdown"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        ref={trigger}
        variant="secondary"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          const bounds = trigger.current.getBoundingClientRect();
          setPosition({
            top: Math.max(8, Math.min(bounds.bottom + 6, innerHeight - items.length * 44 - 16)),
            left: Math.max(8, Math.min(bounds.left, innerWidth - 216)),
          });
          setOpen(!open);
        }}
      >
        {label}
        <ChevronDown size={16} />
      </Button>
      <AnimatePresence>
        {open && (
          <Motion.div
            id={id}
            className="dropdown-panel"
            style={position}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  item.onClick();
                  setOpen(false);
                  trigger.current?.focus();
                }}
              >
                {item.label}
              </button>
            ))}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
