/** Server answers that mean "this login is over" (see backend Middlewares/Auth.js and Utils/session.js). */
export const SESSION_OVER_MESSAGES = [
  "session timeout, please login again",
  "multiple logins detected. re-login to continue.",
  "invalid authentication, unauthorized user",
  "forbidden, unauthorized user",
  "unauthorized user, user not found",
];

export const SESSION_ENDED_NOTICE = "Your session ended. Please log in again.";

/** Don't re-check the session more often than this when the app is brought back to the front. */
export const SESSION_CHECK_GAP_MS = 30 * 1000;
