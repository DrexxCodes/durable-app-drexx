"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";

const EXIT_MS = 300; // keep in sync with the .sd-panel transition

/**
 * Right-hand side drawer for tablets / desktops (the phone counterpart is BottomSheet).
 * Slides in over a dimmed backdrop; closes on backdrop click, Esc or the X button.
 * Same render-prop contract as BottomSheet: <SideDrawer open onClose>{titleId => <h2 id={titleId}>..</h2>}</SideDrawer>
 */
export default function SideDrawer({ open, onClose, children }) {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const panelRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const opener = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = e => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow || "";
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className={`sd-root${shown ? " is-open" : ""}`} data-no-ptr>
      <div className="sd-backdrop" onClick={onClose} aria-hidden="true" />
      <aside ref={panelRef} className="sd-panel" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <button type="button" className="ui-icon-btn sd-close" onClick={onClose} aria-label="Close">
          <FiX />
        </button>
        {typeof children === "function" ? children(titleId) : children}
      </aside>
    </div>,
    document.body
  );
}
