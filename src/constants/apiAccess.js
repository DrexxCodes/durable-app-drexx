/** Public API hosts. Override per deployment with REACT_APP_GATEWAY_URL / REACT_APP_SANDBOX_URL. */
export const GATEWAY_URL =
	process.env.REACT_APP_GATEWAY_URL || "https://gateway.durabletelecom.com/v1";
export const SANDBOX_URL =
	process.env.REACT_APP_SANDBOX_URL || "https://sandbox.durabletelecom.com/v1";

/** Full endpoint reference, examples and playground live on the docs site. */
export const DOCS_URL = "https://docs.durabletelecom.com";

/** Rate tier shown to the user: reseller rate == API rate. */
export const RATE_NOTE = {
	reseller:
		"You are on reseller rates. Plans and airtime, cable and electricity commission use your cheaper API rate, in the app and through the API.",
	default:
		"You are on standard rates. Ask support to upgrade you to reseller to get the cheaper API rates in the app and through the API.",
};
