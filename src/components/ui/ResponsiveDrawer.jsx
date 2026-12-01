"use client";

import { useCallback, useEffect, useRef } from "react";
import BottomSheet from "@/components/ui/BottomSheet";
import SideDrawer from "@/components/ui/SideDrawer";
import { useIsMobile } from "@/hooks/useIsMobile";

/**
 * Drop-in for ModalComponents: a bottom sheet on phones (< 768px), a right-hand side drawer on larger screens.
 * Same props as ResponsiveModal (isOpen, back, toggle, title, children); `back` / `toggle` is what closes it.
 */
export default function ResponsiveDrawer({ isOpen, back, toggle, title, children }) {
  const isMobile = useIsMobile();

  // stable close handler so the sheet / drawer focus logic does not re-run (and steal focus) on every re-render
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current = back || toggle || null;
  });
  const onClose = useCallback(() => closeRef.current?.(), []);

  const Shell = isMobile ? BottomSheet : SideDrawer;

  return (
    <Shell open={!!isOpen} onClose={onClose}>
      {titleId => (
        <>
          <h2 id={titleId} className="sheet-title">
            {title}
          </h2>
          <div className="sheet-body">{children}</div>
        </>
      )}
    </Shell>
  );
}
