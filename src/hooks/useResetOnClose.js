import { useEffect } from "react";

/**
 * Closing a buy dialog (X, back arrow, swipe down, backdrop) throws the half-finished order away, so the next
 * open starts at the first step instead of the old confirm / PIN screen.
 */
export function useResetOnClose(isOpen, reset) {
  useEffect(() => {
    if (!isOpen) reset();
    // only the open -> closed change matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
}
