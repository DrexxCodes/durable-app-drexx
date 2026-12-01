"use client";

import { useCallback, useEffect, useRef } from "react";
import BottomSheet from "@/components/ui/BottomSheet";
import { ModalComponents } from "@/components/ui/Modal";
import { useIsMobile } from "@/hooks/useIsMobile";

/**
 * Drop-in for ModalComponents: the usual centred dialog on tablets / desktops, a bottom sheet on phones.
 * Same props (isOpen, back, toggle, title, size, children). Whatever `back` (or `toggle`) does for the
 * dialog's arrow is what closes the sheet (X button, backdrop tap, Esc, swipe down).
 */
export default function ResponsiveModal({ isOpen, back, toggle, title, size, children }) {
  const isMobile = useIsMobile();

  // BottomSheet re-runs its focus handling whenever `onClose` changes identity, which would steal focus from
  // the input being typed in on every re-render. So hand it one stable function that calls the latest handler.
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current = back || toggle || null;
  });
  const onClose = useCallback(() => closeRef.current?.(), []);

  if (!isMobile) {
    return (
      <ModalComponents isOpen={isOpen} back={back} toggle={toggle} title={title} size={size}>
        {children}
      </ModalComponents>
    );
  }

  return (
    <BottomSheet open={!!isOpen} onClose={onClose}>
      {titleId => (
        <>
          <h2 id={titleId} className="sheet-title">
            {title}
          </h2>
          <div className="sheet-body">{children}</div>
        </>
      )}
    </BottomSheet>
  );
}
