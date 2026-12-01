"use client";

import { useEffect, useState } from "react";

/** Below Bootstrap's `md` breakpoint (the same 768px the rest of the app switches layouts at). */
export const MOBILE_QUERY = "(max-width: 767.98px)";

/**
 * True on phone-sized screens. Reads the real value on the very first render (pages are client-only,
 * `ssr: false`), so a dialog that opens on arrival never flashes the desktop version first.
 */
export function useIsMobile(query = MOBILE_QUERY) {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? false : !!window.matchMedia?.(query).matches
  );

  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export default useIsMobile;
