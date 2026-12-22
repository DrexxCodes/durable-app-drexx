import { useEffect, useRef } from "react";
import axios from "axios";
import { TOKEN } from "@/Data/Actions/ActionTypes";
import { useURL, useURL4 } from "@/Data/Config";
import { SESSION_CHECK_GAP_MS } from "@/constants/session";

/**
 * A phone can keep the app in memory for days. Each time it comes back to the front (or back online), ask the
 * server whether the login is still good, so the customer is sent to login now and not at "Buy".
 * A rejection is handled by the session guard (lib/session.js); network errors are ignored.
 */
export function useSessionHeartbeat() {
  const last = useRef(Date.now()); // start-up has just verified the session

  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== "visible" || !localStorage.getItem(TOKEN)) return;
      if (Date.now() - last.current < SESSION_CHECK_GAP_MS) return;
      last.current = Date.now();
      axios.get("/api/v1/user/session", { baseURL: useURL4 || useURL }).catch(() => {});
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
}
