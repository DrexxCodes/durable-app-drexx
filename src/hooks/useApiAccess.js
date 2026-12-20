import { useCallback, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const errorMessage = err =>
	err?.response?.data?.error?.[0]?.msg || err?.message || "Something went wrong";

export const useCopy = () =>
	useCallback(async (text, label = "Text") => {
		try {
			await navigator.clipboard.writeText(text);
			toast.success(`${label} copied`);
		} catch (error) {
			toast.error("Could not copy, select and copy it manually");
		}
	}, []);

/** Save / remove the webhook URL on the user's API key. `refresh` reloads the keys afterwards. */
export const useWebhook = refresh => {
	const [saving, setSaving] = useState(false);

	const run = useCallback(
		async (request, success) => {
			setSaving(true);
			try {
				await request();
				toast.success(success);
				if (refresh) await refresh();
				return true;
			} catch (err) {
				toast.error(errorMessage(err));
				return false;
			} finally {
				setSaving(false);
			}
		},
		[refresh]
	);

	const save = useCallback(
		webhook =>
			run(() => axios.post("/api/v1/keys/webhook", { webhook }), "Webhook saved"),
		[run]
	);
	const remove = useCallback(
		() => run(() => axios.put("/api/v1/keys/webhook"), "Webhook removed"),
		[run]
	);

	return { saving, save, remove };
};
