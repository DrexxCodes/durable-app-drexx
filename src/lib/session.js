import { SESSION_OVER_MESSAGES } from "@/constants/session";

/** True when the server definitely rejected the login (never for a network problem or a 5xx). */
export const isSessionRejection = err => {
  const status = err?.response?.status;
  if (status === 401) return true;
  if (![400, 403, 404].includes(status)) return false;
  const msg = String(err?.response?.data?.error?.[0]?.msg || "").toLowerCase();
  return SESSION_OVER_MESSAGES.includes(msg);
};

const sentToken = config =>
  config?.headers?.get?.("Authorization") ?? config?.headers?.Authorization ?? null;

/**
 * One place that reacts to a dead session, whatever request found out. Only requests made with the CURRENT
 * token count: a slow answer for an old token (or the 2FA token) must not log out a fresh login.
 */
export function installSessionGuard(instance, { getToken, onExpired }) {
  if (instance.__sessionGuardInstalled) return;
  instance.__sessionGuardInstalled = true;

  instance.interceptors.response.use(undefined, err => {
    const token = getToken();
    if (token && sentToken(err?.config) === token && isSessionRejection(err)) {
      err.sessionEnded = true;
      onExpired();
    }
    return Promise.reject(err);
  });
}
