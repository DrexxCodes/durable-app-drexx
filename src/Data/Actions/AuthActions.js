import { runPool } from "@/lib/taskPool";
import {
	LOGIN_USER,
	LOGIN_USER_FAIL,
	LOGOUT,
	TOKEN,
	GET_USER,
	GET_USER_LOADING,
	GET_USER_FAIL,
	REGISTER_USER,
	UPDATE_USER,
	REGISTER_USER_FAIL,
	UPDATE_USER_FAIL,
	UPDATE_PASSWORD,
	UPDATE_PASSWORD_FAIL,
	SET_SUCCESS,
	LOGIN_USER_2FA,
	TOKEN_2FA,
	SESSION_EXPIRED,
} from "@/Data/Actions/ActionTypes";
import { isSessionRejection } from "@/lib/session";
import { SESSION_ENDED_NOTICE } from "@/constants/session";
import { SetAuthToken, useURL, useURL4 } from "@/Data/Config";
import axios from "axios";
import { toast } from "react-toastify";
import { clearErrors, returnErrors } from "@/Data/Reducer/ErrorReducer";
import {
	getCablesPackages,
	getCablesTypes,
	getDataToBuy,
	getEducationToBuy,
	getElectricityToBuy,
} from "@/Data/Actions/DataActions";
import { getBiller, getCategory, getNetwork } from "@/Data/Actions/ProviderAction";
import { getSettings } from "@/Data/Reducer/SettingsReducer";
import { getUseCase } from "@/Data/Reducer/UseCaseReducer";
import { getServicesHistory, getWalletBalance } from "@/Data/Actions/GeneralAction";
import { manageFaqs, manageManualBanks, getNotify } from "@/Data/Actions/NotificationAction";

// LOGOUT
export const logoutUser = () => async dispatch => {
	const token = localStorage.getItem(TOKEN);
	dispatch({ type: LOGOUT });
	SetAuthToken(null);
	dispatch(clearErrors());
	if (!token) return;
	try {
		await axios.post(
			`/api/v1/user/logout`,
			{},
			{ baseURL: useURL4 || useURL, headers: { "Authorization": token, "frontend-source": "webuser" } }
		);
	} catch (err) {
		// already signed out on this device; nothing to tell the user
		console.log(err.response?.data?.error || err.message);
	}
};

// The server no longer accepts this login (replaced, expired or signed out elsewhere).
export const expireSession = () => dispatch => {
	dispatch({ type: SESSION_EXPIRED });
	SetAuthToken(null);
	dispatch(clearErrors());
	toast.info(SESSION_ENDED_NOTICE, { toastId: "session-ended", autoClose: 6000 });
};

// Login used to fire 16 requests at once. Browsers only run ~6 per host, so the
// dashboard's own data queued behind catalogs (plans, banks, FAQs...) the user may
// never open in this session. Same requests, now in priority order:
//  1. what the dashboard shows (balance, settings/switches, notifications, recent activity)
//  2. everything else, three at a time, most-used first
const bootstrapAfterLogin = dispatch => {
	const critical = [
		getWalletBalance(),
		getSettings(),
		getUseCase(),
		getNotify("incoming"),
		getServicesHistory("all"),
	].map(action => dispatch(action));

	const rest = [
		() => getNetwork(),
		() => getDataToBuy(),
		() => getCategory(),
		() => getBiller(),
		() => getServicesHistory("all", { streamline: "month" }),
		() => getServicesHistory("all", { streamline: "day" }),
		() => getCablesTypes(),
		() => getElectricityToBuy(),
		() => getEducationToBuy(),
		() => getCablesPackages(),
		() => manageManualBanks("get"),
		() => manageFaqs("faq"),
	];

	// start the rest once the critical set is done (or after 1.5s, whichever is first)
	Promise.race([
		Promise.allSettled(critical),
		new Promise(resolve => setTimeout(resolve, 1500)),
	]).then(() =>
		runPool(
			rest.map(make => async () => {
				if (!localStorage.getItem(TOKEN)) return; // logged out meanwhile
				await dispatch(make());
			}),
			3
		)
	);
};

// GET USER INFO
export const loadUser = () => async dispatch => {
	const token = localStorage.getItem(TOKEN);
	// guests have nothing to verify: skip the request
	if (!token) return dispatch({ type: GET_USER_FAIL });
	SetAuthToken(token);

	dispatch({ type: GET_USER_LOADING });
	dispatch(clearErrors());
	try {
		let res = await axios.get(`/api/v1/user`, {
			baseURL: useURL4 || useURL,
			// baseURL: type === "data" ? useURL2 || useURL : useURL,
		});
		if (res?.data?.data) {
			// The server rotates the access token when the old one has < 6h left and ALREADY
			// invalidates the old one for writes. Keep axios on the new token as well as
			// localStorage, otherwise every purchase / virtual-account call is sent with the
			// stale token and fails with "Session timeout, please login again".
			if (res.data.token) {
				localStorage.setItem(TOKEN, res.data.token);
				SetAuthToken(res.data.token);
			}
			dispatch({
				type: GET_USER,
				payload: res.data,
			});
			bootstrapAfterLogin(dispatch);
		} else {
			dispatch({ type: GET_USER_FAIL });
		}
	} catch (err) {
		console.log(err.response?.data?.error || err.message);
		// Rejected login: the session guard has usually cleared it already.
		if (isSessionRejection(err)) {
			if (!err.sessionEnded) dispatch(expireSession());
			return;
		}
		// No proof either way (offline, server down, rate limit): keep the token and let the user retry.
		dispatch({ type: GET_USER_FAIL, payload: { offline: true } });
	}
};

// LOGIN ACTION
export const loginUser = userData => async dispatch => {
	try {
		let res = await axios.post(`/api/v1/user/login`, { ...userData });
		dispatch(clearErrors());

			dispatch({
				type:
					res?.data?.is2FAEnabled === "enable" ? LOGIN_USER_2FA : LOGIN_USER,
				is2FAType:
					res?.data?.is2FAEnabled === "enable" ? res?.data?.is2FAType : null,
				payload: res.data,
			});
			if (res?.data?.is2FAEnabled !== "enable") dispatch(loadUser());
			toast.success(res.data.msg, { autoClose: 5000 });
		
	} catch (err) {
		if (err?.response?.status === 429 || err?.response?.status === 405)
			toast.error(err?.response?.data ? err?.response?.data : err?.message);
		console.log({ err });
		let error = err.response?.data?.error;
		if (error) {
			dispatch(returnErrors({ error, status: err?.response?.status }));
		}
		dispatch({ type: LOGIN_USER_FAIL });
	}
};

export const loginUser2FA = userData => async dispatch => {
	try {
		let res = await axios.put(
			`/api/v1/user/is2fa-authenticate`,
			{ ...userData },
			{
				headers: {
					Authorization: localStorage.getItem(TOKEN_2FA),
				},
			}
		);
		dispatch(clearErrors());

			dispatch({
				type:
					res?.data?.is2FAEnabled === "enable" ? LOGIN_USER_2FA : LOGIN_USER,
				payload: res.data,
			});
			if (res?.data?.is2FAEnabled !== "enable") dispatch(loadUser());
			toast.success(res.data.msg, { autoClose: 5000 });
		
	} catch (err) {
		if (err?.response?.status === 429 || err?.response?.status === 405)
			toast.error(err?.response?.data ? err?.response?.data : err?.message);
		console.log({ err });
		let error = err.response?.data?.error;
		if (error) {
			dispatch(returnErrors({ error, status: err?.response?.status }));
		}
		dispatch({ type: LOGIN_USER_FAIL });
	}
};

// REGISTER ACTION
// Resolves to true when the account was created, false otherwise, so the page can
// move on right after the request instead of waiting on a store flag.
export const registerUser = userData => async dispatch => {
	dispatch(clearErrors());
	try {
		var res = await axios.post(
			"/api/v1/user",
			{ ...userData },
			{
				baseURL: useURL4 || useURL,
				timeout: 60000, // never leave the sign up button spinning forever
				// baseURL: type === "data" ? useURL2 || useURL : useURL,
			}
		);

		dispatch({
			type: REGISTER_USER,
			payload: res.data,
		});
		toast.success(res.data.msg, { autoClose: 5000 });
		return true;
	} catch (err) {
		if (err?.response?.status === 429 || err?.response?.status === 405)
			toast.error(err?.response?.data ? err?.response?.data : err?.message);
		console.log({ err });
		let error = err.response?.data?.error;
		if (error) {
			dispatch(returnErrors({ error, status: err?.response?.status }));
		} else if (err?.response?.status !== 429 && err?.response?.status !== 405) {
			// timeout / offline / unexpected body: tell the user instead of failing silently
			toast.error(
				err?.code === "ECONNABORTED"
					? "Sign up is taking too long. Please check your connection and try again."
					: err?.message || "Could not complete sign up, please try again."
			);
		}
		dispatch({ type: REGISTER_USER_FAIL });
		return false;
	}
};

export const updatePassword = userData => async dispatch => {
	dispatch(clearErrors());

	try {
		var res = await axios.put(
			`/api/v1/user/update-password`,
			{ ...userData },
			{
				baseURL: useURL4 || useURL,
				// baseURL: type === "data" ? useURL2 || useURL : useURL,
			}
		);

		dispatch({
			type: UPDATE_PASSWORD,
			payload: res.data,
		});
		dispatch({ type: SET_SUCCESS, payload: res?.data?.msg });
	} catch (err) {
		if (err?.response?.status === 429 || err?.response?.status === 405)
			toast.error(err?.response?.data ? err?.response?.data : err?.message);
		console.log({ err });
		let error = err.response?.data?.error;
		if (error) {
			dispatch(returnErrors({ error, status: err?.response?.status }));
		}
		dispatch({ type: UPDATE_PASSWORD_FAIL });
	}
};

export const updateUser = (userData, type) => async dispatch => {
	dispatch(clearErrors());

	try {
		var avatar, res;
		if (type === "profile-image") {
			let media = await imageUpload([userData.logo]);
			avatar = media[0];
			// console.log({ avatar, media, userData });
			res = await axios.put(
				`/api/v1/user/update-avatar`,
				{
					...userData,
					avatar,
				},
				{
					baseURL: useURL4 || useURL,
					// baseURL: type === "data" ? useURL2 || useURL : useURL,
				}
			);
		} else {
			res = await axios.put(
				`/api/v1/user`,
				{ ...userData },
				{
					baseURL: useURL4 || useURL,
					// baseURL: type === "data" ? useURL2 || useURL : useURL,
				}
			);
		}

		dispatch({
			type: UPDATE_USER,
			payload: res.data,
		});
		dispatch({ type: SET_SUCCESS, payload: res?.data?.msg });
	} catch (err) {
		if (err?.response?.status === 429 || err?.response?.status === 405)
			toast.error(err?.response?.data ? err?.response?.data : err?.message);
		console.log({ err });
		let error = err.response?.data?.error;
		if (error) {
			dispatch(returnErrors({ error, status: err?.response?.status }));
		}
		dispatch({ type: UPDATE_USER_FAIL });
	}
};

export const imageUpload = async images => {
	let imgArr = [];
	for (const item of images) {
		// console.log({ item });
		let post = new FormData();
		post.append(`file`, item);

		let res = await axios.post(`/api/v1/file`, post, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		});
		const data = await res.data?.data;

		Array.isArray(data) ? (imgArr = [...imgArr, ...data]) : imgArr.push(data);
	}
	return imgArr;
};
