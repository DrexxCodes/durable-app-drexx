/**
 * Turns ANY failed request into the `[{ msg, param }]` list the global error dialog (GlobalModals) shows.
 *
 * The dialog used to appear only when the server answered with `{ error: [...] }`. Every other failure left the
 * buy button spinning and then stopping with no message at all: a dropped connection (mobile networks, Airtel
 * in particular, cut long-idle connections), a timeout, a gateway page from a proxy (502/503/504, HTML body) or a
 * plain-text answer such as a rate-limit notice.
 */

const isHtml = text => typeof text === "string" && /^\s*</.test(text);

const firstText = value => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string") return value[0].trim();
  return "";
};

/**
 * true when we cannot know whether the server finished the request (no answer, timeout, or a gateway/5xx
 * answer). For a purchase this means "it may still have gone through".
 */
export const isUnconfirmed = err => {
  const status = err?.response?.status;
  if (!err?.response) return true; // network error, timeout, aborted
  return status === 408 || status === 504 || status === 524 || status === 502 || status === 503;
};

export const UNCONFIRMED_PURCHASE_MSG =
  "We lost connection before we could confirm your purchase, so it may still be processing. Please check your transaction history before trying again.";

export const toErrorList = (err, { purchase = false, elapsedMs } = {}) => {
  const res = err?.response;
  const data = res?.data;

  // 1. The server's own list: show it untouched.
  if (Array.isArray(data?.error) && data.error.some(item => item?.msg)) return data.error;

  // 2. Another readable shape from the server (string error, message, detail, plain text).
  const text =
    firstText(data?.error) ||
    firstText(data?.message) ||
    firstText(data?.detail) ||
    (typeof data === "string" && !isHtml(data) ? data.slice(0, 200).trim() : "");
  if (text && !isUnconfirmed(err)) return [{ msg: text, param: "server" }];

  // 3. No usable answer.
  if (isUnconfirmed(err)) {
    // A short code + seconds waited tells support whether the connection was refused at once (host blocked /
    // DNS) or cut after a long wait (idle connection dropped by the network).
    const code = err?.code || (err?.response ? `HTTP ${err.response.status}` : "NO_RESPONSE");
    const tag = elapsedMs !== undefined ? ` (${code}, ${Math.round(elapsedMs / 1000)}s)` : "";
    return [
      {
        msg:
          (purchase
            ? UNCONFIRMED_PURCHASE_MSG
            : "Network problem. Please check your connection and try again.") + tag,
        param: "network",
      },
    ];
  }
  if (res?.status === 429)
    return [{ msg: "Too many requests. Please wait a few seconds and try again.", param: "rate" }];

  // Never show axios's own "Request failed with status code 400": it means nothing to a customer.
  const fallback = purchase
    ? "Your purchase could not be completed. Please check your transaction history for its status."
    : "Something went wrong. Please try again.";
  return [{ msg: text || fallback, param: "server" }];
};
